import type { CollectionBeforeValidateHook } from 'payload';

const MAX_SLUG_LENGTH = 80;

/**
 * URL slug from a title: accents stripped (ñ → n, á → a), lowercase,
 * hyphen-separated, cut at a word boundary.
 */
export function slugify(text: string): string {
  const slug = text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (slug.length <= MAX_SLUG_LENGTH) return slug;
  const cut = slug.slice(0, MAX_SLUG_LENGTH + 1);
  const lastHyphen = cut.lastIndexOf('-');
  return (lastHyphen > 0 ? cut.slice(0, lastHyphen) : cut).replace(/-+$/, '');
}

/**
 * The Spanish slug a post should be saved with, or `undefined` to leave the
 * submitted one alone. A Spanish post must not reuse its English slug: that
 * produces /es/blog/<english-slug> URLs, which rank poorly for Spanish
 * queries and later need a 301. When the slug is missing or copies the
 * English one, it is rebuilt from the Spanish title.
 */
export function resolveSpanishSlug({
  slug,
  title,
  englishSlug,
}: {
  slug: unknown;
  title: unknown;
  englishSlug?: string | null;
}): string | undefined {
  if (typeof title !== 'string' || !title.trim()) return undefined;
  const missing = typeof slug !== 'string' || !slug.trim();
  const copiesEnglish =
    typeof slug === 'string' && !!englishSlug && slug === englishSlug;
  if (!missing && !copiesEnglish) return undefined;
  const fromTitle = slugify(title);
  // A Spanish title identical to the English one gives the same slug back;
  // keep what was sent rather than pretend to fix it.
  if (!fromTitle || fromTitle === englishSlug) return undefined;
  return fromTitle;
}

/**
 * Whether a save should have its Spanish slug checked. On create the slug is
 * always checked (it may be missing). On update only when the request sends
 * a slug: a partial save (content, meta…) must never rewrite the URL.
 */
export function shouldCheckSlug(
  operation: 'create' | 'update' | string | undefined,
  data: Record<string, unknown>,
): boolean {
  return operation === 'create' || Object.hasOwn(data, 'slug');
}

/**
 * Guards the n8n → Payload pipeline, which has written English slugs into
 * the Spanish locale (e.g. /es/blog/what-is-car-insurance-deductible).
 */
export const ensureSpanishSlug: CollectionBeforeValidateHook = async ({
  data,
  req,
  originalDoc,
  operation,
}) => {
  if (!data || req.locale !== 'es') return data;
  if (!shouldCheckSlug(operation, data)) return data;

  let englishSlug: string | null = null;
  if (originalDoc?.id) {
    try {
      // Do NOT pass `req` here. Payload's local API sets `req.locale` from
      // the `locale` option when it reuses a request, so passing it switched
      // the surrounding Spanish save to English and wrote the Spanish
      // document over the English one.
      const en = await req.payload.findByID({
        collection: 'blog-posts',
        id: originalDoc.id,
        locale: 'en',
        fallbackLocale: false,
        depth: 0,
      });
      englishSlug = typeof en?.slug === 'string' ? en.slug : null;
    } catch {
      englishSlug = null;
    } finally {
      // Belt and braces: whatever happened above, this save stays Spanish.
      req.locale = 'es';
    }
  }

  const title = data.title ?? originalDoc?.title;
  const next = resolveSpanishSlug({ slug: data.slug, title, englishSlug });
  if (next) {
    req.payload.logger.warn(
      `blog-posts: Spanish slug "${String(data.slug ?? '')}" replaced with "${next}"`,
    );
    return { ...data, slug: next };
  }
  return data;
};
