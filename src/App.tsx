import { useEffect, useState } from 'react';
import { About } from './components/About';
import { AdminLoginPage } from './components/AdminLoginPage';
import { AdminSection } from './components/AdminSection';
import { BlogDetailPage } from './components/BlogDetailPage';
import { Blogs } from './components/Blogs';
import { CanvasEffects } from './components/CanvasEffects';
import { Contact } from './components/Contact';
import { CourseTopicsPage } from './components/CourseTopicsPage';
import { DetailsDialog } from './components/DetailsDialog';
import { Experience } from './components/Experience';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { Projects } from './components/Projects';
import { Skills } from './components/Skills';
import { isRealtimeDbConfigured } from './lib/firebase';
import {
  getBlogDetailPath,
  getCoursePath,
  getPortfolioBasePath,
  resolveCurrentRoute,
  type AppRoute,
} from './lib/routes';
import {
  subscribeBlogs,
  subscribeDailyLogs,
  subscribeInquiries,
  subscribeProjects,
  subscribeResumeMeta,
  subscribeSprints,
  subscribeTasks,
  subscribeTopics,
} from './services/realtimeDb';
import {
  setBlogsFromRtdb,
  setDailyLogsFromRtdb,
  setSprintsFromRtdb,
  setTasksFromRtdb,
  setTopicsFromRtdb,
} from './store/adminSlice';
import {
  selectIsAuthenticated,
  setInquiriesFromRtdb,
} from './store/authSlice';
import { useAppDispatch, useAppSelector } from './store/hooks';
import {
  setProjectsFromRtdb,
  setRtdbStatus,
  updateResumeMeta,
} from './store/portfolioSlice';
import {
  selectPaused,
  selectScrollProgress,
  setScrollProgress,
} from './store/uiSlice';

export function App() {
  const dispatch = useAppDispatch();
  const paused = useAppSelector(selectPaused);
  const scrollProgress = useAppSelector(selectScrollProgress);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const [route, setRoute] = useState<AppRoute>(() => resolveCurrentRoute());

  const adminView = route.kind === 'admin';

  useEffect(() => {
    const syncRoute = () => {
      setRoute(resolveCurrentRoute());
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const navigateToPortfolio = () => {
    window.history.pushState({}, '', getPortfolioBasePath());
    setRoute({ kind: 'home' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToCourse = (slug: string) => {
    window.history.pushState({}, '', getCoursePath(slug));
    setRoute({ kind: 'course', slug });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToBlog = (blogId: string) => {
    window.history.pushState({}, '', getBlogDetailPath(blogId));
    setRoute({ kind: 'blog', id: blogId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    document.body.classList.toggle('paused', paused);
  }, [paused]);

  useEffect(() => {
    if (!isRealtimeDbConfigured) return;

    const unsubProjects = subscribeProjects(
      (projects) => {
        dispatch(setProjectsFromRtdb(projects));
      },
      (message) => {
        dispatch(setRtdbStatus({ status: 'error', error: message }));
      },
    );

    const unsubResumeMeta = subscribeResumeMeta(
      (meta) => {
        dispatch(updateResumeMeta(meta));
      },
      (message) => {
        dispatch(setRtdbStatus({ status: 'error', error: message }));
      },
    );

    return () => {
      unsubProjects();
      unsubResumeMeta();
    };
  }, [dispatch]);

  useEffect(() => {
    if (!isRealtimeDbConfigured || !isAuthenticated) return;

    const unsubBlogs = subscribeBlogs(
      (blogs) => {
        dispatch(setBlogsFromRtdb(blogs));
      },
      (message) => {
        dispatch(setRtdbStatus({ status: 'error', error: message }));
      },
    );

    return () => {
      unsubBlogs();
    };
  }, [dispatch, isAuthenticated]);

  useEffect(() => {
    if (!isRealtimeDbConfigured || !isAuthenticated || !adminView) return;

    const reportError = (message: string) => {
      dispatch(setRtdbStatus({ status: 'error', error: message }));
    };

    const unsubInquiries = subscribeInquiries(
      (inquiries) => dispatch(setInquiriesFromRtdb(inquiries)),
      reportError,
    );
    const unsubSprints = subscribeSprints(
      (sprints) => dispatch(setSprintsFromRtdb(sprints)),
      reportError,
    );
    const unsubTasks = subscribeTasks(
      (tasks) => dispatch(setTasksFromRtdb(tasks)),
      reportError,
    );
    const unsubTopics = subscribeTopics(
      (topics) => dispatch(setTopicsFromRtdb(topics)),
      reportError,
    );
    const unsubDailyLogs = subscribeDailyLogs(
      (logs) => dispatch(setDailyLogsFromRtdb(logs)),
      reportError,
    );

    return () => {
      unsubInquiries();
      unsubSprints();
      unsubTasks();
      unsubTopics();
      unsubDailyLogs();
    };
  }, [dispatch, isAuthenticated, adminView]);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const target = e.target;
      if (!(target instanceof Element)) return;
      const card = target.closest('.glass');
      if (card instanceof HTMLElement) {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--y', `${e.clientY - rect.top}px`);
      }
    };

    document.addEventListener('pointermove', handlePointerMove);
    return () => {
      document.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  useEffect(() => {
    if (route.kind !== 'home') {
      dispatch(setScrollProgress(0));
      window.scrollTo(0, 0);
      return;
    }

    const revealElements = Array.from(document.querySelectorAll('.reveal'));
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('show');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06 },
    );

    revealElements.forEach((el) => observer.observe(el));

    const handleScroll = () => {
      const scrollable = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      dispatch(setScrollProgress((window.scrollY / scrollable) * 100));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
    };
  }, [dispatch, route.kind]);

  return (
    <>
      <div className="aurora" />
      {!(adminView && isAuthenticated) ? <CanvasEffects /> : null}

      {route.kind === 'admin' ? (
        isAuthenticated ? (
          <AdminSection onBackToPortfolio={navigateToPortfolio} />
        ) : (
          <AdminLoginPage onBackToPortfolio={navigateToPortfolio} />
        )
      ) : route.kind === 'course' ? (
        isAuthenticated ? (
          <>
            <CourseTopicsPage
              slug={route.slug}
              onBackToPortfolio={navigateToPortfolio}
              onOpenCourse={navigateToCourse}
              onOpenBlog={navigateToBlog}
            />
            <footer>
              Designed with curiosity &amp; built with passion · Rohit Rawat
            </footer>
          </>
        ) : (
          <AdminLoginPage onBackToPortfolio={navigateToPortfolio} />
        )
      ) : route.kind === 'blog' ? (
        isAuthenticated ? (
          <>
            <BlogDetailPage
              blogId={route.id}
              onBackToPortfolio={navigateToPortfolio}
              onOpenCourse={navigateToCourse}
              onOpenBlog={navigateToBlog}
            />
            <footer>
              Designed with curiosity &amp; built with passion · Rohit Rawat
            </footer>
          </>
        ) : (
          <AdminLoginPage onBackToPortfolio={navigateToPortfolio} />
        )
      ) : (
        <>
          <div className="meter" style={{ width: `${scrollProgress}%` }} />
          <Navbar />
          <main className="wrap">
            <Hero />
            <About />
            <Skills />
            <Projects />
            {isAuthenticated ? (
              <Blogs
                onOpenCourse={navigateToCourse}
                onOpenBlog={navigateToBlog}
              />
            ) : null}
            <Experience />
            <Contact />
          </main>
          <footer>
            Designed with curiosity &amp; built with passion · Rohit Rawat
          </footer>
          <DetailsDialog />
        </>
      )}
    </>
  );
}

export default App;
