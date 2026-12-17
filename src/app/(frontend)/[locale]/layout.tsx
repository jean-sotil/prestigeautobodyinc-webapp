import type { Metadata } from 'next';
import { Inter, Poppins } from 'next/font/google';
import '../../globals.css';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { BASE_URL } from '@/lib/seo';
import { getMessages } from 'next-intl/server';
import Header from '@/components/layout/Header';
import Footer from '@/components/Footer';
import WhatsAppWidget from '@/components/WhatsAppWidget';
import { WebsiteJsonLd } from '@/components/seo';
import { BreadcrumbProvider } from '@/components/BreadcrumbContext';
import GoogleAnalytics from '@/components/analytics/GoogleAnalytics';
import AnalyticsUserProperties from '@/components/analytics/AnalyticsUserProperties';
import ConsentBanner from '@/components/analytics/ConsentBanner';
import { WebVitals } from '@/components/performance/WebVitals';
import { QueryProvider } from '@/providers/QueryProvider';
import { cn } from '@/lib/utils';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const poppins = Poppins({
  variable: '--font-display',
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  display: 'swap',
});

interface MessagesType {
  metadata?: {
    title?: string;
    description?: string;
  };
}

const OG_IMAGE = `${BASE_URL}/og-image.jpg`;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const messages = (await getMessages({ locale })) as MessagesType;

  const title = messages.metadata?.title || 'Prestige Auto Body Inc.';
  const description =
    messages.metadata?.description || 'Professional auto body repair services';
  const ogLocale = locale === 'es' ? 'es_US' : 'en_US';

  return {
    metadataBase: new URL(BASE_URL),
    // `absolute` opts out of the parent layout's '%s | Prestige Auto Body'
    // template. These titles already name the brand, so templating them
    // produced '… | Prestige | Prestige Auto Body' at 77 chars.
    title: { absolute: title },
    description,
    alternates: {
      canonical: `${BASE_URL}/${locale}`,
      languages: {
        'en-US': `${BASE_URL}/en`,
        'es-US': `${BASE_URL}/es`,
        'x-default': `${BASE_URL}/en`,
      },
    },
    openGraph: {
      title,
      description,
      url: `${BASE_URL}/${locale}`,
      locale: ogLocale,
      alternateLocale: locale === 'en' ? 'es_US' : 'en_US',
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

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const messages = (await getMessages({ locale })) as MessagesType;

  return (
    <html lang={locale} suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        {/* Font Preloading for LCP Optimization */}
        <link
          rel="preload"
          href="/fonts/inter-fallback.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/poppins-fallback.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link rel="dns-prefetch" href="//www.google.com" />
        <link rel="dns-prefetch" href="//www.googletagmanager.com" />
        <link rel="dns-prefetch" href="//elfsightcdn.com" />
        <link rel="dns-prefetch" href="//static.elfsight.com" />
      </head>
      <body
        className={cn(
          inter.variable,
          poppins.variable,
          'font-sans antialiased',
        )}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-white focus:text-black focus:rounded focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Skip to main content
        </a>
        <WebVitals />
        <QueryProvider>
          <NextIntlClientProvider messages={messages} locale={locale}>
            <BreadcrumbProvider>
              <GoogleAnalytics />
              <AnalyticsUserProperties />
              <WebsiteJsonLd
                locale={locale}
                description={messages.metadata?.description}
              />
              <Header />
              <main id="main-content" tabIndex={-1}>
                {children}
              </main>
              <Footer />
              <ConsentBanner />
              <WhatsAppWidget />
            </BreadcrumbProvider>
          </NextIntlClientProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
