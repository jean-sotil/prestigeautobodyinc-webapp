import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
// @ts-expect-error — plain .mjs script without type declarations
import {
  replaceText,
  lengthProblems,
} from '../../scripts/update-blog-meta.mjs';

const doc = (...texts: string[]) => ({
  root: {
    type: 'root',
    children: texts.map((text) => ({
      type: 'paragraph',
      children: [{ type: 'text', text }],
    })),
  },
});

describe('replaceText', () => {
  it('swaps a phrase that occurs once and leaves the input alone', () => {
    const input = doc('How to file one in New Jersey and New York.');
    const result = replaceText(
      input,
      'in New Jersey and New York',
      'in Maryland',
    );
    expect(result.status).toBe('replaced');
    expect(result.content.root.children[0].children[0].text).toBe(
      'How to file one in Maryland.',
    );
    expect(input.root.children[0].children[0].text).toContain('New Jersey');
  });

  it('reports a phrase that is already replaced', () => {
    expect(replaceText(doc('in Maryland'), 'in NJ', 'in Maryland').status).toBe(
      'already',
    );
  });

  it('refuses missing or repeated phrases', () => {
    expect(replaceText(doc('nothing here'), 'NJ', 'MD').status).toBe(
      'not-found',
    );
    expect(replaceText(doc('NJ', 'NJ again'), 'NJ', 'MD').status).toBe(
      'ambiguous',
    );
  });
});

describe('blog meta plan', () => {
  const plan = JSON.parse(
    readFileSync('scripts/blog-meta-plan.json', 'utf8'),
  ) as Array<{
    locale: string;
    slug: string;
    title?: string;
    description?: string;
  }>;

  it('keeps every title ≤ 60 and description ≤ 160 characters', () => {
    for (const entry of plan) {
      expect(lengthProblems(entry), `${entry.locale}/${entry.slug}`).toEqual(
        [],
      );
    }
  });

  it('lists each post once per locale', () => {
    const keys = plan.map((e) => `${e.locale}:${e.slug}`);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
