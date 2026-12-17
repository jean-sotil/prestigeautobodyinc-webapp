import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { getPathname, Link } from '@/i18n/navigation';
import { BASE_URL, HREFLANG } from '@/lib/seo';
import { AREAS } from '@/lib/areas';
import { BreadcrumbJsonLd } from '@/components/seo';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'areas' });
  const enPath = getPathname({ locale: 'en', href: '/areas' });
  const esPath = getPathname({ locale: 'es', href: '/areas' });
  const currentPath = locale === 'es' ? esPath : enPath;

  return {
    title: { absolute: t('hubTitle') },
    description: t('hubDescription'),
    alternates: {
      canonical: `${BASE_URL}${currentPath}`,
      languages: {
        [HREFLANG.en]: `${BASE_URL}${enPath}`,
        [HREFLANG.es]: `${BASE_URL}${esPath}`,
        'x-default': `${BASE_URL}${enPath}`,
      },
    },
    openGraph: {
      title: t('hubTitle'),
      description: t('hubDescription'),
      url: `${BASE_URL}${currentPath}`,
      locale: locale === 'es' ? 'es_US' : 'en_US',
      type: 'website',
    },
  };
}

export default async function AreasHubPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = locale === 'es' ? 'es' : 'en';
  setRequestLocale(loc);
  const [t, nav] = await Promise.all([
    getTranslations({ locale, namespace: 'areas' }),
    getTranslations({ locale, namespace: 'nav' }),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
      <BreadcrumbJsonLd
        items={[
          { name: nav('home'), item: `/${locale}` },
          {
            name: nav('areas'),
            item: getPathname({ locale: loc, href: '/areas' }),
          },
        ]}
        locale={locale}
      />
      <h1 className="text-3xl md:text-4xl font-bold text-foreground tracking-tight">
        {t('hubH1')}
      </h1>
      <p className="mt-4 max-w-3xl text-base md:text-lg text-(--text-secondary) leading-relaxed">
        {t('hubIntro')}
      </p>

      <ul className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {AREAS.map((area) => (
          <li key={area.slug}>
            <Link
              href={{ pathname: '/areas/[city]', params: { city: area.slug } }}
              className="block h-full rounded-xl border border-border bg-background p-5 hover:border-primary transition-colors"
            >
              <span className="block text-lg font-semibold text-foreground">
                {t('h1', { city: area.name })}
              </span>
              <span className="mt-2 block text-sm text-(--text-secondary) line-clamp-3">
                {area.copy[loc].intro}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
