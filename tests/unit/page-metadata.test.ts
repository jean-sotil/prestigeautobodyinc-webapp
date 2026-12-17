import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Collects every metaTitle/metaDescription (and meta.title/meta.description)
// pair from the message files, so a rewrite that truncates in the SERP or
// duplicates another page's snippet fails here instead of in Search Console.

type Pair = { path: string; title?: string; description?: string };

function collect(node: unknown, path: string, out: Pair[]): void {
  if (!node || typeof node !== 'object') return;
  const obj = node as Record<string, unknown>;
  if (
    typeof obj.metaTitle === 'string' ||
    typeof obj.metaDescription === 'string'
  ) {
    out.push({
      path,
      title: obj.metaTitle as string | undefined,
      description: obj.metaDescription as string | undefined,
    });
  }
  for (const [key, value] of Object.entries(obj)) {
    if (key === 'meta' && value && typeof value === 'object') {
      const meta = value as Record<string, unknown>;
      if (
        typeof meta.title === 'string' &&
        typeof meta.description === 'string'
      ) {
        out.push({
          path: `${path}.meta`,
          title: meta.title,
          description: meta.description,
        });
      }
    }
    collect(value, path ? `${path}.${key}` : key, out);
  }
}

for (const locale of ['en', 'es'] as const) {
  const messages = JSON.parse(readFileSync(`messages/${locale}.json`, 'utf8'));
  const pairs: Pair[] = [];
  collect(messages, '', pairs);
  // The areas namespace is a template ({city}) filled in per page.
  const pages = pairs.filter((p) => !p.path.startsWith('areas'));

  describe(`${locale} page metadata`, () => {
    it('finds the service pages', () => {
      expect(pages.map((p) => p.path)).toContain(
        'services.pages.collisionRepair',
      );
    });

    it('keeps titles ≤ 60 and descriptions ≤ 160 characters', () => {
      const long = pages.flatMap((p) => [
        ...(p.title && p.title.length > 60
          ? [`${p.path} title ${p.title.length}`]
          : []),
        ...(p.description && p.description.length > 160
          ? [`${p.path} description ${p.description.length}`]
          : []),
      ]);
      expect(long).toEqual([]);
    });

    it('has no duplicate titles or descriptions', () => {
      for (const field of ['title', 'description'] as const) {
        const values = pages.map((p) => p[field]).filter(Boolean);
        expect(values.filter((v, i) => values.indexOf(v) !== i)).toEqual([]);
      }
    });
  });
}

describe('rewritten service pages (CTR brief, Dec 2026)', () => {
  const en = JSON.parse(readFileSync('messages/en.json', 'utf8'));
  const es = JSON.parse(readFileSync('messages/es.json', 'utf8'));
  const rewritten = [
    en.services.pages.collisionRepair.metaDescription,
    en.carWash.meta.description,
    es.services.pages.collisionRepair.metaDescription,
    es.carWash.meta.description,
  ];

  it('keeps descriptions 140–155 characters and ends with the phone number', () => {
    for (const d of rewritten) {
      expect(d.length).toBeGreaterThanOrEqual(140);
      expect(d.length).toBeLessThanOrEqual(155);
      expect(d.endsWith('(301) 578-8779.')).toBe(true);
    }
  });
});
