import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { getPathname, Link } from '@/i18n/navigation';
import { BASE_URL, HREFLANG } from '@/lib/seo';
import { getHeroMedia, pickAlt } from '@/lib/heroMedia';
import {
  AREAS,
  getArea,
  getOtherAreas,
  type Area,
  type AreaLocale,
} from '@/lib/areas';
import { SHOP_PHONE_TEL } from '@/lib/business';
import { BreadcrumbJsonLd, FAQJsonLd } from '@/components/seo';
import { CTABanner, ServiceHero, ServiceJsonLd } from '@/components/services';
import BreadcrumbTitleSetter from '@/components/BreadcrumbTitleSetter';

const HERO_SLUG = 'collision-repair';
const OG_IMAGE = '/og-image.jpg';

// Only the cities in AREAS exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    AREAS.map((a) => ({ locale, city: a.slug })),
  );
}

function asLocale(locale: string): AreaLocale {
  return locale === 'es' ? 'es' : 'en';
}

function areaPath(locale: AreaLocale, slug: string) {
  return getPathname({
    locale,
    href: { pathname: '/areas/[city]', params: { city: slug } },
  });
}

/** Area-scoped `areaServed` for the Service schema. */
function areaServedFor(area: Area) {
  return {
    '@type': 'City',
    name: `${area.name}, MD`,
    containedInPlace: {
      '@type': 'AdministrativeArea',
      name: `${area.county}, MD`,
    },
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; city: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, city } = await params;
  const area = getArea(city);
  if (!area) return {};
  const locale = asLocale(rawLocale);
  const t = await getTranslations({ locale, namespace: 'areas' });

  const title = t('metaTitle', { city: area.name });
  const description = t('metaDescription', { city: area.name });
  const enPath = areaPath('en', area.slug);
  const esPath = areaPath('es', area.slug);
  const currentPath = locale === 'es' ? esPath : enPath;

  return {
    // The brand is already in the title; skip the layout's template.
    title: { absolute: title },
    description,
    alternates: {
      canonical: `${BASE_URL}${currentPath}`,
      languages: {
        [HREFLANG.en]: `${BASE_URL}${enPath}`,
        [HREFLANG.es]: `${BASE_URL}${esPath}`,
        'x-default': `${BASE_URL}${enPath}`,
      },
    },
    openGraph: {
      title,
      description,
      url: `${BASE_URL}${currentPath}`,
      locale: locale === 'es' ? 'es_US' : 'en_US',
      alternateLocale: locale === 'es' ? 'en_US' : 'es_US',
      type: 'website',
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [OG_IMAGE],
    },
  };
}

const CORE_SERVICES = [
  { href: '/collision-repair', key: 'collisionRepair' },
  { href: '/auto-body-services', key: 'autoBodyServices' },
  { href: '/auto-painting', key: 'autoPainting' },
  { href: '/insurance-claims', key: 'insuranceClaims' },
] as const;

const STAT_KEYS = ['icar', 'warranty', 'towing', 'insurance'] as const;

export default async function AreaPage({
  params,
}: {
  params: Promise<{ locale: string; city: string }>;
}) {
  const { locale: rawLocale, city } = await params;
  const area = getArea(city);
  if (!area) notFound();
  const locale = asLocale(rawLocale);
  // Statically generated: tell next-intl the locale so server-side <Link>s
  // point at /es/... rather than the default locale.
  setRequestLocale(locale);
  const copy = area.copy[locale];

  const [t, nav, s, h, heroMedia] = await Promise.all([
    getTranslations({ locale, namespace: 'areas' }),
    getTranslations({ locale, namespace: 'nav' }),
    getTranslations({ locale, namespace: 'services' }),
    getTranslations({ locale, namespace: 'header' }),
    getHeroMedia(HERO_SLUG),
  ]);

  const vars = { city: area.name };
  const h1 = t('h1', vars);
  const path = areaPath(locale, area.slug);
  const hubPath = getPathname({ locale, href: '/areas' });

  const breadcrumbItems = [
    { name: nav('home'), item: `/${locale}` },
    { name: nav('areas'), item: hubPath },
    { name: area.name, item: path },
  ];

  const sectionClass = 'max-w-3xl';
  const h2Class = 'text-2xl md:text-3xl font-bold text-foreground mb-4';
  const pClass = 'text-base md:text-lg text-(--text-secondary) leading-relaxed';

  return (
    <>
      <ServiceJsonLd
        serviceName={h1}
        description={t('metaDescription', vars)}
        url={path}
        serviceType={['Collision Repair', 'Auto Body Repair', 'Auto Painting']}
        areaServed={areaServedFor(area)}
        showAggregateRating
        locale={locale}
      />
      <FAQJsonLd faqs={copy.faqs} locale={locale} />
      <BreadcrumbJsonLd items={breadcrumbItems} locale={locale} />
      <BreadcrumbTitleSetter title={area.name} />

      <ServiceHero
        slug={HERO_SLUG}
        imageAlt={pickAlt(heroMedia, locale, h1)}
        title={h1}
        description={copy.intro}
        ctaEstimateLabel={s('getEstimate')}
        ctaPhoneLabel={`Call ${h('phone')}`}
        phone={SHOP_PHONE_TEL}
        phoneDisplay={h('phone')}
        media={heroMedia}
      />

      {/* Stats bar */}
      <section className="bg-muted border-y border-border">
        <dl className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
          {STAT_KEYS.map((k) => (
            <div key={k}>
              <dt className="sr-only">{t(`stats.${k}Label`)}</dt>
              <dd className="text-xl md:text-2xl font-bold text-primary">
                {t(`stats.${k}`)}
              </dd>
              <dd className="text-sm text-(--text-secondary)">
                {t(`stats.${k}Label`)}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-12">
        <p className="overline">
          {t('overline', { city: area.name, county: area.county })}
        </p>

        <section className={sectionClass}>
          <h2 className={h2Class}>{t('roadsHeading', vars)}</h2>
          <p className={pClass}>{copy.roads}</p>
        </section>

        <section className={sectionClass}>
          <h2 className={h2Class}>{t('localHeading', vars)}</h2>
          <p className={pClass}>{copy.local}</p>
          <p className="mt-3 text-sm text-(--text-secondary)">
            {t('zipLabel', { zips: area.zipCodes.join(', ') })}
          </p>
        </section>

        <section className={sectionClass}>
          <h2 className={h2Class}>{t('gettingHereHeading', vars)}</h2>
          <p className={pClass}>{copy.gettingHere}</p>
        </section>

        <section>
          <h2 className={h2Class}>{t('servicesHeading', vars)}</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CORE_SERVICES.map(({ href, key }) => (
              <li key={key}>
                <Link
                  href={href}
                  className="block h-full rounded-xl border border-border bg-background p-5 font-semibold text-foreground hover:border-primary hover:text-primary transition-colors"
                >
                  {nav(key)} →
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className={sectionClass}>
          <h2 className={h2Class}>{t('faqHeading', vars)}</h2>
          <dl className="space-y-6">
            {copy.faqs.map((faq) => (
              <div key={faq.question}>
                <dt className="font-semibold text-foreground text-lg">
                  {faq.question}
                </dt>
                <dd className={`mt-2 ${pClass}`}>{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <OtherAreas area={area} heading={t('otherAreasHeading')} />

      <CTABanner
        headline={t('ctaHeadline', vars)}
        subtitle={t('ctaSubtitle')}
        ctaQuoteLabel={s('ctaQuote')}
        ctaPhoneLabel={`Call ${h('phone')}`}
        phone={SHOP_PHONE_TEL}
        phoneDisplay={h('phone')}
      />
    </>
  );
}

/** Same chips as the service pages, nearest neighbours first. */
function OtherAreas({ area, heading }: { area: Area; heading: string }) {
  const ordered = getOtherAreas(area);
  return (
    <section className="py-16 bg-muted">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">
          {heading}
        </h2>
        <ul className="mt-8 flex flex-wrap gap-3">
          {ordered.map((a) => (
            <li key={a.slug}>
              <Link
                href={{ pathname: '/areas/[city]', params: { city: a.slug } }}
                className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-background text-foreground border border-border hover:border-primary hover:text-primary transition-colors"
              >
                {a.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
