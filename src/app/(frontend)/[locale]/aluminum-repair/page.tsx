import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { BASE_URL, HREFLANG } from '@/lib/seo';
import { getPathname } from '@/i18n/navigation';
import { ServicePageTemplate, ServiceJsonLd } from '@/components/services';
import { getHeroMedia, pickAlt } from '@/lib/heroMedia';
import {
  BreadcrumbJsonLd,
  generateBreadcrumbItems,
  FAQJsonLd,
} from '@/components/seo';

// Organic Ranking Plan §5.3: claim "aluminum auto body repair". The blog post
// aluminum-vs-steel-body-repair ranks for the informational version and
// links here.
const SERVICE_KEY = 'aluminumRepair';
const PATHNAME = '/aluminum-repair' as const;
const HERO_SLUG = 'collision-repair';
const OG_IMAGE = '/hero/homepage/desktop/homepage-hero-desktop.webp';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'services' });

  const title = t(`pages.${SERVICE_KEY}.metaTitle`);
  const description = t(`pages.${SERVICE_KEY}.metaDescription`);
  const enPath = getPathname({ locale: 'en', href: PATHNAME });
  const esPath = getPathname({ locale: 'es', href: PATHNAME });
  const currentPath = locale === 'es' ? esPath : enPath;

  return {
    title,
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
      images: [{ url: OG_IMAGE, width: 1920, height: 1080, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [OG_IMAGE],
    },
  };
}

export default async function AluminumRepairPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const [t, heroMedia, nav] = await Promise.all([
    getTranslations({ locale, namespace: 'services' }),
    getHeroMedia(HERO_SLUG),
    getTranslations({ locale, namespace: 'nav' }),
  ]);

  const localizedPath = getPathname({
    locale: locale as 'en' | 'es',
    href: PATHNAME,
  });

  const breadcrumbItems = generateBreadcrumbItems(
    nav('aluminumRepair'),
    localizedPath,
    nav('home'),
    locale,
  );

  const faqs = t.raw(`pages.${SERVICE_KEY}.faqs`) as Array<{
    question: string;
    answer: string;
  }>;

  return (
    <>
      <ServiceJsonLd
        serviceName="Aluminum Auto Body Repair"
        description={t(`pages.${SERVICE_KEY}.metaDescription`)}
        url={localizedPath}
        serviceType={['Aluminum Auto Body Repair', 'Collision Repair']}
        showAggregateRating
        locale={locale}
      />
      <FAQJsonLd faqs={faqs} locale={locale} />
      <BreadcrumbJsonLd items={breadcrumbItems} locale={locale} />
      <ServicePageTemplate
        serviceKey={SERVICE_KEY}
        heroSlug={HERO_SLUG}
        locale={locale}
        heroMedia={heroMedia}
        heroAlt={pickAlt(
          heroMedia,
          locale,
          t(`pages.${SERVICE_KEY}.heroImageAlt`),
        )}
      />
    </>
  );
}
