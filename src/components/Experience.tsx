import { selectIsAuthenticated } from '../store/authSlice';
import { useAppSelector } from '../store/hooks';
import { selectExperienceItems } from '../store/portfolioSlice';
import { Card, DetailList, SectionHeader, TagList } from './ui';

export function Experience() {
  const experienceItems = useAppSelector(selectExperienceItems);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  return (
    <section className="reveal" id="experience">
      <SectionHeader
        eyebrow={isAuthenticated ? '05 / Journey' : '04 / Journey'}
        title="Experience & education."
      />
      <Card className="timeline">
        {experienceItems.map((item) => (
          <article key={item.title}>
            <span className="eyebrow">{item.eyebrow}</span>
            <h3>{item.title}</h3>
            {item.subtitle ? (
              <p className="timeline-subtitle">{item.subtitle}</p>
            ) : null}
            <p>{item.description}</p>
            <DetailList items={item.highlights} />
            <TagList tags={item.tags} />
          </article>
        ))}
      </Card>
    </section>
  );
}
