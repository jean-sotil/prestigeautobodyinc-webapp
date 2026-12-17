import { test, expect } from '@playwright/test';

const LOCALES = ['en', 'es'] as const;

// Pages to test — only pages that exist and have real content
const PAGES = [
  { path: '', name: 'Home' },
  { path: '/about', name: 'About' },
  { path: '/collision-repair', name: 'Collision Repair' },
  { path: '/auto-body-services', name: 'Auto Body Services' },
  { path: '/auto-painting', name: 'Auto Painting' },
  { path: '/contact', name: 'Contact' },
  { path: '/get-a-quote', name: 'Get a Quote' },
];

test.describe('SEO — Meta Tags', () => {
  for (const locale of LOCALES) {
    for (const page of PAGES) {
      test(`${page.name} (${locale}) has required meta tags`, async ({
        page: p,
      }) => {
        await p.goto(`/${locale}${page.path}`, {
          waitUntil: 'domcontentloaded',
        });

        // Title must exist and not be empty
        const title = await p.title();
        expect(title.length).toBeGreaterThan(0);

        // Meta description
        const description = p.locator('meta[name="description"]');
        await expect(description).toHaveAttribute('content', /.+/);

        // Canonical URL — must not duplicate the locale segment
        // (regression guard for the /en/en/... bug on auto-body-services)
        const canonical = p.locator('link[rel="canonical"]');
        await expect(canonical).toHaveAttribute('href', /https?:\/\/.+/);
        const canonicalHref = await canonical.getAttribute('href');
        expect(canonicalHref).not.toMatch(/\/(en|es)\/(en|es)\//);

        // Open Graph
        await expect(p.locator('meta[property="og:title"]')).toHaveAttribute(
          'content',
          /.+/,
        );
        await expect(
          p.locator('meta[property="og:description"]'),
        ).toHaveAttribute('content', /.+/);
        await expect(p.locator('meta[property="og:url"]')).toHaveAttribute(
          'content',
          /https?:\/\/.+/,
        );

        // Twitter card
        await expect(p.locator('meta[name="twitter:card"]')).toHaveAttribute(
          'content',
          /.+/,
        );
      });
    }
  }
});

test.describe('SEO — Hreflang Alternates', () => {
  for (const page of PAGES) {
    test(`${page.name} has EN/ES hreflang links`, async ({ page: p }) => {
      await p.goto(`/en${page.path}`, { waitUntil: 'domcontentloaded' });

      // Should have hreflang for en
      const enLink = p.locator('link[hreflang="en-US"]');
      await expect(enLink).toHaveAttribute('href', /\/en/);

      // Should have hreflang for es
      const esLink = p.locator('link[hreflang="es-US"]');
      await expect(esLink).toHaveAttribute('href', /\/es/);

      // Should have x-default
      const xDefault = p.locator('link[hreflang="x-default"]');
      await expect(xDefault).toHaveAttribute('href', /\/en/);
    });
  }
});

test.describe('SEO — Heading Structure', () => {
  for (const locale of LOCALES) {
    for (const page of PAGES) {
      test(`${page.name} (${locale}) has exactly one h1`, async ({
        page: p,
      }) => {
        await p.goto(`/${locale}${page.path}`, {
          waitUntil: 'domcontentloaded',
        });
        const h1Count = await p.locator('h1').count();
        expect(h1Count).toBe(1);
      });
    }
  }
});

test.describe('SEO — JSON-LD Structured Data', () => {
  test('Home (en) has LocalBusiness JSON-LD', async ({ page }) => {
    await page.goto('/en', { waitUntil: 'domcontentloaded' });

    const scripts = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();

    const hasLocalBusiness = scripts.some((s) => {
      try {
        const data = JSON.parse(s);
        return (
          data['@type'] === 'LocalBusiness' ||
          data['@type'] === 'AutoBodyShop' ||
          data['@type']?.includes?.('AutoBodyShop')
        );
      } catch {
        return false;
      }
    });

    expect(hasLocalBusiness).toBe(true);
  });

  test('Home (en) has WebSite JSON-LD', async ({ page }) => {
    await page.goto('/en', { waitUntil: 'domcontentloaded' });

    const scripts = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();

    const hasWebSite = scripts.some((s) => {
      try {
        const data = JSON.parse(s);
        return data['@type'] === 'WebSite';
      } catch {
        return false;
      }
    });

    expect(hasWebSite).toBe(true);
  });
});

test.describe('SEO — Breadcrumb & Service JSON-LD locale consistency', () => {
  // Regression guard: pages that hardcode `/${locale}/<english-slug>` instead
  // of resolving the actual localized slug produce breadcrumb/Service JSON-LD
  // pointing at a URL that doesn't exist on the ES site (e.g. /es/towing
  // instead of /es/remolque, which 404s because next-intl's pathnames config
  // only serves the translated slug for that locale).
  const LOCALIZED_ROUTES = [
    { path: '/towing', esSlug: '/es/remolque', name: 'Towing' },
    {
      path: '/rental-assistance',
      esSlug: '/es/asistencia-de-alquiler',
      name: 'Rental Assistance',
    },
    { path: '/locations', esSlug: '/es/ubicaciones', name: 'Locations' },
    {
      path: '/certifications',
      esSlug: '/es/certificaciones',
      name: 'Certifications',
    },
    { path: '/our-team', esSlug: '/es/nuestro-equipo', name: 'Our Team' },
  ];

  for (const route of LOCALIZED_ROUTES) {
    test(`${route.name} (es) breadcrumb JSON-LD uses the localized slug`, async ({
      page,
    }) => {
      await page.goto(`${route.esSlug}`, { waitUntil: 'domcontentloaded' });

      const scripts = await page
        .locator('script[type="application/ld+json"]')
        .allTextContents();

      const breadcrumb = scripts
        .map((s) => {
          try {
            return JSON.parse(s);
          } catch {
            return null;
          }
        })
        .find((d) => d?.['@type'] === 'BreadcrumbList');

      expect(breadcrumb).toBeDefined();
      const currentPageItem = breadcrumb.itemListElement.at(-1);
      expect(currentPageItem.item).toContain(route.esSlug);
      expect(currentPageItem.item).not.toContain(`/es${route.path}`);
    });
  }
});

test.describe('SEO — Robots & Sitemap', () => {
  test('robots.txt is accessible and blocks /admin/', async ({ page }) => {
    const res = await page.goto('/robots.txt');
    expect(res?.status()).toBe(200);
    const body = await res?.text();
    expect(body).toContain('Disallow: /admin/');
    expect(body).toContain('Sitemap:');
  });

  test('sitemap.xml is accessible', async ({ page }) => {
    const res = await page.goto('/sitemap.xml');
    expect(res?.status()).toBe(200);
    const body = await res?.text();
    expect(body).toContain('<urlset');
    expect(body).toContain('/en');
    expect(body).toContain('/es');
  });

  test('sitemap.xml includes /auto-body-services', async ({ page }) => {
    const res = await page.goto('/sitemap.xml');
    const body = await res?.text();
    expect(body).toContain('/en/auto-body-services');
    expect(body).toContain('/es/servicios-de-carroceria');
  });
});

test.describe('SEO — HTML lang attribute', () => {
  test('EN page has lang="en"', async ({ page }) => {
    await page.goto('/en', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('ES page has lang="es"', async ({ page }) => {
    await page.goto('/es', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  });
});
