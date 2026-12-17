export interface ServiceFaqItem {
  question: string;
  answer: string;
}

interface ServiceFAQProps {
  heading: string;
  items: ServiceFaqItem[];
  id?: string;
}

/**
 * Visible FAQ for a service page. Google only honours FAQPage markup that
 * matches content on the page, so this renders the same items the page
 * passes to <FAQJsonLd>.
 */
export function ServiceFAQ({
  heading,
  items,
  id = 'service-faq',
}: ServiceFAQProps) {
  if (!items.length) return null;
  return (
    <section className="py-16" aria-labelledby={id}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2
          id={id}
          className="text-2xl md:text-3xl font-bold text-foreground tracking-tight"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {heading}
        </h2>
        <div className="mt-8 divide-y divide-border border-y border-border">
          {items.map((faq) => (
            <details key={faq.question} className="group py-5">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-lg font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                <h3 className="text-lg font-semibold">{faq.question}</h3>
                <span
                  aria-hidden="true"
                  className="mt-1 text-primary transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 text-base text-(--text-secondary) leading-relaxed">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
