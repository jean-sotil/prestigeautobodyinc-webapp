/**
 * IndexNow (https://www.indexnow.org): tells Bing, Yandex, Seznam and Naver
 * that a URL changed. Bing's index feeds ChatGPT search and Copilot, so a
 * published post can be cited within hours instead of waiting for a crawl.
 *
 * The key is public by design: it is served at /<key>.txt to prove ownership.
 */
import { PRODUCTION_URL } from '@/lib/seo';

export const INDEXNOW_KEY = '741298a9899d67e1c6c526d96d35cc49';
export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';

export function indexNowBody(urls: string[]) {
  return {
    host: new URL(PRODUCTION_URL).host,
    key: INDEXNOW_KEY,
    keyLocation: `${PRODUCTION_URL}/${INDEXNOW_KEY}.txt`,
    urlList: urls,
  };
}

/**
 * Submits URLs from production only (previews and local saves would announce
 * URLs that are not live). Never throws: a failed ping must not fail a save.
 */
export async function submitToIndexNow(urls: string[]): Promise<boolean> {
  if (process.env.VERCEL_ENV !== 'production' || urls.length === 0) {
    return false;
  }
  try {
    const res = await fetch(INDEXNOW_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(indexNowBody(urls)),
      signal: AbortSignal.timeout(5000),
    });
    return res.ok;
  } catch {
    return false;
  }
}
