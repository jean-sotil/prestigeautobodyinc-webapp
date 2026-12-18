import { revalidatePath } from 'next/cache';
import { submitToIndexNow } from '@/lib/indexnow';
import { PRODUCTION_URL } from '@/lib/seo';
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  PayloadRequest,
} from 'payload';

type PublishState = { publishStatus?: string | null } | null | undefined;

/**
 * A change reaches public pages only if the post is live before or after it:
 * publishing, editing a live post, or unpublishing/archiving one. Saving a
 * draft that was never published changes nothing visitors or Google can see.
 */
export function affectsPublicPages(
  doc: PublishState,
  previousDoc?: PublishState,
): boolean {
  return (
    doc?.publishStatus === 'published' ||
    previousDoc?.publishStatus === 'published'
  );
}

/**
 * Payload runs inside the Next.js server, so the hook can revalidate
 * directly; no round-trip through /api/revalidate is needed.
 *
 * The sitemap is prerendered at build time, so without this a new post stays
 * out of sitemap.xml until the next deploy. Every post page is revalidated,
 * not just the changed one, because related posts rotate through the whole
 * archive (see `pickRelatedPosts`) and a new post changes its neighbours.
 */
function revalidateBlog(req: PayloadRequest): void {
  try {
    revalidatePath('/sitemap.xml');
    revalidatePath('/(frontend)/[locale]/blog', 'page');
    revalidatePath('/(frontend)/[locale]/blog/[slug]', 'page');
  } catch (error) {
    // Outside a Next.js request (e.g. a seed script using the Local API)
    // there is no cache to revalidate; the next build picks the change up.
    req.payload.logger.warn(
      `Blog revalidation skipped: ${error instanceof Error ? error.message : error}`,
    );
  }
}

/**
 * The public URLs a save changed, for IndexNow: the post itself in the locale
 * that was saved (n8n saves EN, then ES, so each gets its own ping), plus the
 * blog index and sitemap. Unpublishing pings too, so engines drop the URL.
 */
export function changedUrls(
  doc: PublishState & { slug?: unknown },
  locale: string | undefined,
  baseUrl: string,
): string[] {
  const lang = locale === 'es' ? 'es' : 'en';
  const urls = [`${baseUrl}/${lang}/blog`, `${baseUrl}/sitemap.xml`];
  if (typeof doc?.slug === 'string' && doc.slug) {
    urls.unshift(`${baseUrl}/${lang}/blog/${doc.slug}`);
  }
  return urls;
}

export const revalidateBlogAfterChange: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  req,
}) => {
  if (affectsPublicPages(doc, previousDoc)) {
    revalidateBlog(req);
    await submitToIndexNow(
      changedUrls(doc, req.locale ?? undefined, PRODUCTION_URL),
    );
  }
  return doc;
};

export const revalidateBlogAfterDelete: CollectionAfterDeleteHook = ({
  doc,
  req,
}) => {
  if (affectsPublicPages(doc)) revalidateBlog(req);
  return doc;
};
