import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

vi.mock('payload', () => ({ getPayload: vi.fn() }));
vi.mock('@/payload/payload.config', () => ({ default: {} }));

import robots, { AI_CRAWLERS, DISALLOW } from '@/app/robots';
import { buildLlmsFullTxt, buildLlmsTxt, SERVICES } from '@/lib/llms';
import { AREAS } from '@/lib/areas';
import { BUSINESS_INFO } from '@/lib/business';
import { INDEXNOW_KEY, indexNowBody } from '@/lib/indexnow';
import { changedUrls } from '@/payload/hooks/revalidateBlog';

describe('robots.txt', () => {
  const rules = [robots().rules].flat();

  it('names every AI crawler and blocks the same private paths for them', () => {
    const ai = rules.find((r) => Array.isArray(r.userAgent));
    expect(ai?.userAgent).toEqual([...AI_CRAWLERS]);
    expect(ai?.disallow).toEqual(DISALLOW);
    for (const bot of [
      'GPTBot',
      'OAI-SearchBot',
      'ClaudeBot',
      'PerplexityBot',
      'Google-Extended',
    ]) {
      expect(AI_CRAWLERS).toContain(bot);
    }
  });

  it('keeps /api and /admin blocked for everyone', () => {
    for (const r of rules) {
      expect(r.disallow).toEqual(expect.arrayContaining(['/api/', '/admin/']));
    }
  });
});

describe('llms.txt', () => {
  const posts = [
    { slug: 'hit-a-deer', title: 'Hit a Deer?', excerpt: 'What to do.' },
  ];
  const txt = buildLlmsTxt(posts);

  it('follows the llmstxt.org shape: H1, blockquote summary, H2 link lists', () => {
    const lines = txt.split('\n');
    expect(lines[0]).toBe('# Prestige Auto Body');
    expect(lines[2].startsWith('> ')).toBe(true);
    expect(txt).toMatch(/^## Services$/m);
    expect(txt).toMatch(/^## Optional$/m);
  });

  it('carries the NAP from business.ts and links every service, area and post', () => {
    expect(txt).toContain('928 Philadelphia Avenue, Silver Spring, MD 20910');
    expect(txt).toContain('(301) 578-8779');
    for (const s of SERVICES)
      expect(txt).toContain(`https://www.prestigeautobodyinc.com${s.path}`);
    for (const a of AREAS) expect(txt).toContain(`/en/areas/${a.slug}`);
    expect(txt).toContain(
      '[Hit a Deer?](https://www.prestigeautobodyinc.com/en/blog/hit-a-deer): What to do.',
    );
  });

  it('links only to www URLs, apart from the shop profiles', () => {
    const profiles: readonly string[] = BUSINESS_INFO.sameAs;
    const links = [...txt.matchAll(/\]\((https?:[^)]+)\)/g)]
      .map((m) => m[1])
      .filter((l) => !profiles.includes(l));
    expect(
      links.every((l) => l.startsWith('https://www.prestigeautobodyinc.com/')),
    ).toBe(true);
  });

  it('full text includes every service FAQ and area', () => {
    const full = buildLlmsFullTxt();
    for (const s of SERVICES)
      for (const f of s.faqs) expect(full).toContain(f.question);
    for (const a of AREAS) expect(full).toContain(a.copy.en.intro);
  });
});

describe('IndexNow', () => {
  it('serves the key file from /public', () => {
    expect(readFileSync(`public/${INDEXNOW_KEY}.txt`, 'utf8').trim()).toBe(
      INDEXNOW_KEY,
    );
  });

  it('builds a request for the www host', () => {
    const body = indexNowBody(['https://www.prestigeautobodyinc.com/en']);
    expect(body.host).toBe('www.prestigeautobodyinc.com');
    expect(body.keyLocation).toBe(
      `https://www.prestigeautobodyinc.com/${INDEXNOW_KEY}.txt`,
    );
  });

  it('pings the saved locale’s post URL, the blog index and the sitemap', () => {
    const base = 'https://www.prestigeautobodyinc.com';
    expect(changedUrls({ slug: 'que-es-deducible' }, 'es', base)).toEqual([
      `${base}/es/blog/que-es-deducible`,
      `${base}/es/blog`,
      `${base}/sitemap.xml`,
    ]);
    expect(changedUrls({}, undefined, base)).toEqual([
      `${base}/en/blog`,
      `${base}/sitemap.xml`,
    ]);
  });
});

describe('business facts stay consistent', () => {
  // Founded 1997 (owner, Dec 2026). The site once said 30+, 40+ and "since
  // 2004" at the same time; chatbots repeat whichever version they read.
  const stale =
    /\b(30|40)\+|three decades|tres décadas|since 2004|desde 2004|over 30 years|más de 30 años/i;

  it.each(['en', 'es'])(
    '%s messages carry no stale years-in-business claim',
    (locale) => {
      const text = readFileSync(`messages/${locale}.json`, 'utf8');
      expect(text.match(stale)).toBeNull();
      expect(text).toContain('1997');
    },
  );

  // Certification copy says only what the owner confirmed: I-CAR Gold Class
  // since 2019 and Platinum Level technicians. ASE was never confirmed.
  it.each(['en', 'es'])(
    '%s messages make no unconfirmed certification claim',
    (locale) => {
      const text = readFileSync(`messages/${locale}.json`, 'utf8');
      expect(text).not.toMatch(
        /\bASE\b|highest industry certif|certificaciones más altas/,
      );
    },
  );

  it('llms.txt states the founding year and the I-CAR levels', () => {
    const txt = buildLlmsTxt([]);
    expect(txt).toContain('Founded: 1997');
    expect(txt).toContain('I-CAR Gold Class shop every year since 2019');
    expect(buildLlmsFullTxt()).toContain('Platinum');
    expect(txt).toContain('yelp.com/biz/prestige-auto-body-silver-spring');
    expect(txt).toContain('bbb.org/us/md/silver-spring/');
  });
});
