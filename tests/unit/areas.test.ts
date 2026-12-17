import { describe, it, expect } from 'vitest';
import { AREAS, AREA_SLUGS, getArea, getOtherAreas } from '@/lib/areas';

const PLAN_CITIES = [
  'adelphi',
  'bethesda',
  'chevy-chase',
  'north-bethesda',
  'north-kensington',
  'rockville',
  'silver-spring',
  'south-kensington',
  'takoma-park',
  'wheaton-glenmont',
];

describe('service areas', () => {
  it('covers exactly the ten cities in the ranking plan', () => {
    expect([...AREA_SLUGS].sort()).toEqual(PLAN_CITIES);
  });

  it('only lists real areas as neighbours', () => {
    for (const area of AREAS) {
      for (const n of area.nearby) {
        expect(getArea(n), `${area.slug} → ${n}`).toBeDefined();
        expect(n).not.toBe(area.slug);
      }
    }
  });

  it('links every area page to all nine others, neighbours first', () => {
    for (const area of AREAS) {
      const others = getOtherAreas(area);
      expect(others).toHaveLength(AREAS.length - 1);
      expect(others.slice(0, area.nearby.length).map((a) => a.slug)).toEqual(
        area.nearby,
      );
    }
  });

  it('has complete copy and FAQs in both locales', () => {
    for (const area of AREAS) {
      for (const locale of ['en', 'es'] as const) {
        const c = area.copy[locale];
        for (const field of [
          'intro',
          'roads',
          'local',
          'gettingHere',
        ] as const) {
          expect(
            c[field].length,
            `${area.slug}.${locale}.${field}`,
          ).toBeGreaterThan(80);
        }
        expect(c.faqs.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('never reuses a paragraph between cities (no doorway pages)', () => {
    const seen = new Map<string, string>();
    for (const area of AREAS) {
      for (const locale of ['en', 'es'] as const) {
        const c = area.copy[locale];
        for (const text of [c.intro, c.roads, c.local, c.gettingHere]) {
          expect(
            seen.get(text),
            `${area.slug} duplicates ${seen.get(text)}`,
          ).toBeUndefined();
          seen.set(text, area.slug);
        }
      }
    }
  });
});
