import { selectIsAuthenticated } from '../store/authSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { selectPaused, toggleEffects } from '../store/uiSlice';
import { Button } from './ui';

const NAV_ARROWS = Array.from({ length: 14 }, (_, i) => i);

export function Navbar() {
  const dispatch = useAppDispatch();
  const paused = useAppSelector(selectPaused);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  return (
    <nav>
      <a href="#home" className="logo" aria-label="Rohit Rawat — Home">
        <span className="logo-orb" aria-hidden="true">
          <span className="logo-ring" />
          <span className="logo-letters">RR</span>
        </span>
      </a>

      <div className="nav-flow" aria-hidden="true">
        <div className="nav-flow-track">
          <span className="nav-flow-pulse" />
        </div>
        <div className="nav-flow-arrows">
          {NAV_ARROWS.map((index) => (
            <svg
              key={index}
              className="nav-arrow"
              style={{ animationDelay: `${index * 0.13}s` }}
              viewBox="0 0 12 12"
              fill="none"
            >
              <path
                d="M3.5 2L8 6L3.5 10"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ))}
        </div>
      </div>

      <div className="nav-links">
        <a href="#about">About</a>
        <a href="#skills">Skills</a>
        <a href="#projects">Projects</a>
        {isAuthenticated ? <a href="#blogs">Blogs</a> : null}
        <a href="#contact">Contact</a>
        <Button
          id="toggle"
          size="sm"
          aria-pressed={paused}
          onClick={() => dispatch(toggleEffects())}
        >
          {paused ? 'Enable effects' : 'Pause effects'}
        </Button>
      </div>
    </nav>
  );
}
