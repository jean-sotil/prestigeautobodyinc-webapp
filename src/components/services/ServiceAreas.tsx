import { Link } from '@/i18n/navigation';
import { AREAS } from '@/lib/areas';

interface ServiceAreasProps {
  heading: string;
  /** Area to leave out, e.g. the one whose page this is. */
  excludeSlug?: string;
}

/**
 * Links to every /areas/[city] page. Rendered on the core service pages so
 * each one passes authority to all ten area pages (Organic Ranking Plan §5.1).
 */
export function ServiceAreas({ heading, excludeSlug }: ServiceAreasProps) {
  const areas = AREAS.filter((a) => a.slug !== excludeSlug);
  return (
    <section className="py-16 bg-muted">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2
          className="text-2xl md:text-3xl font-bold text-foreground tracking-tight"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {heading}
        </h2>
        <ul className="mt-8 flex flex-wrap gap-3">
          {areas.map((area) => (
            <li key={area.slug}>
              <Link
                href={{
                  pathname: '/areas/[city]',
                  params: { city: area.slug },
                }}
                className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-background text-foreground border border-border hover:border-primary hover:text-primary transition-colors"
              >
                {area.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
