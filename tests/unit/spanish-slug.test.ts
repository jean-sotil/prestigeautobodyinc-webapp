import { describe, it, expect } from 'vitest';
import { slugify, resolveSpanishSlug } from '@/payload/hooks/spanishSlug';

describe('slugify', () => {
  it('strips accents and punctuation', () => {
    expect(slugify('¿Qué es el deducible del seguro de auto?')).toBe(
      'que-es-el-deducible-del-seguro-de-auto',
    );
    expect(slugify('Reparación de Daños — Año 2026')).toBe(
      'reparacion-de-danos-ano-2026',
    );
  });

  it('cuts long slugs at a word boundary', () => {
    const slug = slugify('palabra '.repeat(30));
    expect(slug.length).toBeLessThanOrEqual(80);
    expect(slug.endsWith('-')).toBe(false);
    expect(slug.endsWith('palabra')).toBe(true);
  });
});

describe('resolveSpanishSlug', () => {
  const title = '¿Qué es el deducible del seguro de auto?';

  it('replaces a slug copied from the English locale', () => {
    expect(
      resolveSpanishSlug({
        slug: 'what-is-car-insurance-deductible',
        title,
        englishSlug: 'what-is-car-insurance-deductible',
      }),
    ).toBe('que-es-el-deducible-del-seguro-de-auto');
  });

  it('fills a missing slug from the title', () => {
    expect(resolveSpanishSlug({ slug: '', title })).toBe(
      'que-es-el-deducible-del-seguro-de-auto',
    );
    expect(resolveSpanishSlug({ slug: undefined, title })).toBe(
      'que-es-el-deducible-del-seguro-de-auto',
    );
  });

  it('keeps a proper Spanish slug', () => {
    expect(
      resolveSpanishSlug({
        slug: 'que-es-deducible-seguro-auto',
        title,
        englishSlug: 'what-is-car-insurance-deductible',
      }),
    ).toBeUndefined();
  });

  it('does nothing without a title or when the title is English too', () => {
    expect(
      resolveSpanishSlug({ slug: 'x', title: '', englishSlug: 'x' }),
    ).toBeUndefined();
    expect(
      resolveSpanishSlug({
        slug: 'hail-damage',
        title: 'Hail Damage',
        englishSlug: 'hail-damage',
      }),
    ).toBeUndefined();
  });
});
