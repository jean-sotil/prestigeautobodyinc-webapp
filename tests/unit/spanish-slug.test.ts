import { describe, it, expect } from 'vitest';
import {
  slugify,
  resolveSpanishSlug,
  shouldCheckSlug,
  ensureSpanishSlug,
} from '@/payload/hooks/spanishSlug';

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

describe('shouldCheckSlug', () => {
  it('always checks on create', () => {
    expect(shouldCheckSlug('create', {})).toBe(true);
  });

  it('skips partial updates that do not send a slug', () => {
    expect(shouldCheckSlug('update', { content: {} })).toBe(false);
    expect(shouldCheckSlug('update', { slug: 'x' })).toBe(true);
  });
});

describe('ensureSpanishSlug hook', () => {
  type HookArgs = Parameters<typeof ensureSpanishSlug>[0];

  function makeReq() {
    const calls: Array<Record<string, unknown>> = [];
    const req = {
      locale: 'es',
      payload: {
        logger: { warn: () => {} },
        findByID: async (args: Record<string, unknown>) => {
          calls.push(args);
          // Simulate Payload's local API mutating a reused request.
          if (args.req) (args.req as { locale: string }).locale = 'en';
          return { slug: 'what-is-car-insurance-deductible' };
        },
      },
    };
    return { req, calls };
  }

  it('leaves a content-only Spanish save alone and never switches locale', async () => {
    const { req, calls } = makeReq();
    const data = { content: { root: {} } };
    const out = await ensureSpanishSlug({
      data,
      req,
      originalDoc: { id: '1', title: 'Título' },
      operation: 'update',
    } as unknown as HookArgs);
    expect(out).toBe(data);
    expect(calls).toHaveLength(0);
    expect(req.locale).toBe('es');
  });

  it('fixes a copied English slug without passing req to findByID', async () => {
    const { req, calls } = makeReq();
    const out = await ensureSpanishSlug({
      data: { slug: 'what-is-car-insurance-deductible' },
      req,
      originalDoc: { id: '1', title: '¿Qué es el deducible del seguro?' },
      operation: 'update',
    } as unknown as HookArgs);
    expect(calls[0]).not.toHaveProperty('req');
    expect(req.locale).toBe('es');
    expect((out as { slug: string }).slug).toBe(
      'que-es-el-deducible-del-seguro',
    );
  });
});
