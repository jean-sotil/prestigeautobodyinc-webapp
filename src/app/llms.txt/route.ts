import { getPayload } from 'payload';
import config from '@/payload/payload.config';
import { buildLlmsTxt, type LlmsPost } from '@/lib/llms';

// Rendered per request and cached at the edge, like the sitemap, so a new
// post shows up without a deploy.
export const dynamic = 'force-dynamic';

export async function GET(): Promise<Response> {
  let posts: LlmsPost[] = [];
  try {
    const payload = await getPayload({ config });
    const result = await payload.find({
      collection: 'blog-posts',
      locale: 'en',
      fallbackLocale: false,
      depth: 0,
      limit: 1000,
      pagination: false,
      sort: '-publishedAt',
      select: { slug: true, title: true, excerpt: true },
      where: { publishStatus: { equals: 'published' } },
    });
    posts = (result.docs as LlmsPost[]).filter((p) => p.slug && p.title);
  } catch {
    // Without the CMS the file still carries the facts, services and areas.
  }

  return new Response(buildLlmsTxt(posts), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
