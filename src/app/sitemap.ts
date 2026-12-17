import type { MetadataRoute } from 'next';
import { BASE_URL } from '@/lib/seo';
import { AREA_SLUGS } from '@/lib/areas';
import { getPayload } from 'payload';
import config from '@/payload/payload.config';

// Render on request. On Vercel the prerendered sitemap was served as a fully
// static file: neither revalidatePath('/sitemap.xml') from the blog hook nor
// `revalidate = 3600` refreshed it (2026-12-02: posts published, sitemap kept
// the build-time copy for hours). Edge caching is set in next.config headers.
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = BASE_URL.replace(/\/$/, '');
  const entries: MetadataRoute.Sitemap = [];

  // Static pages (same as before)
  const staticPages = [
    { en: '/en', es: '/es' },
    { en: '/en/collision-repair', es: '/es/reparacion-de-colisiones' },
    { en: '/en/auto-body-services', es: '/es/servicios-de-carroceria' },
    { en: '/en/auto-painting', es: '/es/pintura-de-autos' },
    { en: '/en/towing', es: '/es/remolque' },
    { en: '/en/insurance-claims', es: '/es/reclamos-de-seguro' },
    { en: '/en/rental-assistance', es: '/es/asistencia-de-alquiler' },
    { en: '/en/about', es: '/es/nosotros' },
    { en: '/en/our-team', es: '/es/nuestro-equipo' },
    { en: '/en/certifications', es: '/es/certificaciones' },
    { en: '/en/contact', es: '/es/contacto' },
    { en: '/en/locations', es: '/es/ubicaciones' },
    { en: '/en/gallery', es: '/es/galeria' },
    { en: '/en/get-a-quote', es: '/es/obtener-cotizacion' },
    { en: '/en/privacy-policy', es: '/es/politica-de-privacidad' },
    { en: '/en/terms-of-service', es: '/es/terminos-de-servicio' },
    { en: '/en/blog', es: '/es/blog' },
    { en: '/en/car-wash-detailing', es: '/es/lavado-y-detallado' },
    { en: '/en/aluminum-repair', es: '/es/reparacion-de-aluminio' },
    { en: '/en/areas', es: '/es/areas' },
    // Service-area pages (Organic Ranking Plan §5.1)
    ...AREA_SLUGS.map((slug) => ({
      en: `/en/areas/${slug}`,
      es: `/es/areas/${slug}`,
    })),
  ];

  // Add static pages
  staticPages.forEach(({ en, es }) => {
    entries.push(
      {
        url: `${baseUrl}${en}`,
        lastModified: new Date(),
        changeFrequency: en.includes('blog') ? 'weekly' : 'monthly',
        priority: en === '/en' ? 1 : 0.8,
        alternates: {
          languages: {
            'en-US': `${baseUrl}${en}`,
            'es-US': `${baseUrl}${es}`,
          },
        },
      },
      {
        url: `${baseUrl}${es}`,
        lastModified: new Date(),
        changeFrequency: es.includes('blog') ? 'weekly' : 'monthly',
        priority: es === '/es' ? 0.95 : 0.8,
        alternates: {
          languages: {
            'en-US': `${baseUrl}${en}`,
            'es-US': `${baseUrl}${es}`,
          },
        },
      },
    );
  });

  // Fetch blog posts from Payload CMS
  try {
    const payload = await getPayload({ config });

    // One query: published posts with every locale's slug ({ en, es }).
    // `locale: 'all'` returns the stored per-locale values (no fallback).
    const posts = await payload.find({
      collection: 'blog-posts',
      depth: 0,
      limit: 1000,
      pagination: false,
      locale: 'all',
      select: { slug: true, updatedAt: true },
      where: {
        publishStatus: { equals: 'published' },
      },
    });

    for (const post of posts.docs as Array<{
      id: string;
      slug?: unknown;
      updatedAt?: string;
    }>) {
      const slugs = post.slug;
      if (!slugs || typeof slugs !== 'object') continue;

      const enSlug = (slugs as Record<string, unknown>)['en'];
      const rawEsSlug = (slugs as Record<string, unknown>)['es'];

      if (typeof enSlug !== 'string' || !enSlug) continue;

      // `locale: 'all'` skips Payload's locale fallback. The blog pages do fall
      // back to the English slug when no Spanish one is stored, so mirror that
      // here; otherwise such posts are live on the site but missing from the
      // sitemap.
      const esSlug =
        typeof rawEsSlug === 'string' && rawEsSlug ? rawEsSlug : enSlug;

      // Use updatedAt from the post, fallback to new Date if not available
      const lastModified = post.updatedAt
        ? new Date(post.updatedAt)
        : new Date();

      // A Spanish slug identical to the English one is untranslated data:
      // never list /es/blog/<english-slug> (the n8n generator now rejects it,
      // and the old ones 301 to their Spanish slug via next.config.ts).
      const skipUntranslatedEs = esSlug === enSlug;

      // Add English URL with hreflang
      entries.push({
        url: `${baseUrl}/en/blog/${enSlug}`,
        lastModified,
        changeFrequency: 'weekly',
        priority: 0.7,
        ...(skipUntranslatedEs
          ? {}
          : {
              alternates: {
                languages: {
                  'en-US': `${baseUrl}/en/blog/${enSlug}`,
                  'es-US': `${baseUrl}/es/blog/${esSlug}`,
                },
              },
            }),
      });

      if (skipUntranslatedEs) continue;

      // Add Spanish URL with hreflang
      entries.push({
        url: `${baseUrl}/es/blog/${esSlug}`,
        lastModified,
        changeFrequency: 'weekly',
        priority: 0.7,
        alternates: {
          languages: {
            'en-US': `${baseUrl}/en/blog/${enSlug}`,
            'es-US': `${baseUrl}/es/blog/${esSlug}`,
          },
        },
      });
    }
  } catch (error) {
    console.error('Error fetching blog posts for sitemap:', error);
    // Sitemap generation continues without blog posts if there's an error
  }

  return entries;
}
