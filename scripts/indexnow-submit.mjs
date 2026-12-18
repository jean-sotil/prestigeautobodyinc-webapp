#!/usr/bin/env node
/**
 * Submits every URL in the live sitemap to IndexNow (Bing, Yandex, Seznam,
 * Naver) in one request. Run once after deploying the key file, and after any
 * bulk change. New and edited blog posts are pinged by the CMS hook.
 *
 *   node scripts/indexnow-submit.mjs           # dry run: lists the URLs
 *   node scripts/indexnow-submit.mjs --apply   # submits them
 */
import { readFileSync } from 'node:fs';

const SITE = 'https://www.prestigeautobodyinc.com';
const key = readFileSync(
  new URL('../src/lib/indexnow.ts', import.meta.url),
  'utf8',
).match(/INDEXNOW_KEY = '([0-9a-f]+)'/)?.[1];
if (!key) throw new Error('INDEXNOW_KEY not found in src/lib/indexnow.ts');

const keyRes = await fetch(`${SITE}/${key}.txt`);
if (!keyRes.ok || (await keyRes.text()).trim() !== key) {
  throw new Error(`${SITE}/${key}.txt is not live yet: deploy first.`);
}

const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
urls.push(`${SITE}/llms.txt`, `${SITE}/llms-full.txt`);
console.log(`${urls.length} URLs`);

if (!process.argv.includes('--apply')) {
  console.log('Dry run. Re-run with --apply to submit.');
  process.exit(0);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: new URL(SITE).host,
    key,
    keyLocation: `${SITE}/${key}.txt`,
    urlList: urls,
  }),
});
console.log(`IndexNow: ${res.status} ${res.statusText}`);
if (!res.ok) process.exit(1);
