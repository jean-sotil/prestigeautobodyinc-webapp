// Rewrite blog post SEO titles/descriptions (and fix exact phrases in the
// body) from a plan file — Organic Ranking Plan §6 (Phase 3).
//
// Plan entries: { locale, slug, title?, description?, replace?: [{ from, to }] }
//   title/description  → meta.title / meta.description (≤60 / ≤160 chars)
//   replace            → exact text to swap in the post body; `from` must occur
//                        exactly once, inside a single text node
//
// Dry run (default): reads the live posts through the public API and prints
// every change with lengths. Needs no credentials:
//   node scripts/update-blog-meta.mjs
//
// Apply: logs in as a CMS user and saves each changed post. Payload keeps the
// previous version, so any post can be restored from its Versions tab:
//   PAYLOAD_EMAIL=… PAYLOAD_PASSWORD=… node scripts/update-blog-meta.mjs --apply
//
// Options: --plan <file> (default scripts/blog-meta-plan.json),
//          PAYLOAD_URL (default https://www.prestigeautobodyinc.com).
// Safe to re-run: values already in place are reported and skipped.

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const MAX_TITLE = 60;
export const MAX_DESCRIPTION = 160;

function* textNodes(node) {
  if (!node || typeof node !== 'object') return;
  if (typeof node.text === 'string') yield node;
  if (Array.isArray(node.children)) {
    for (const child of node.children) yield* textNodes(child);
  }
}

function countOccurrences(haystack, needle) {
  let count = 0;
  for (
    let i = haystack.indexOf(needle);
    i !== -1;
    i = haystack.indexOf(needle, i + 1)
  ) {
    count += 1;
  }
  return count;
}

/**
 * Replace `from` with `to` in a Lexical document. Returns the status and,
 * when replaced, a new document (the input is not mutated).
 *   replaced  — exactly one match, swapped
 *   already   — `from` is gone and `to` is present
 *   not-found — `from` is not inside any single text node
 *   ambiguous — `from` occurs more than once
 */
export function replaceText(content, from, to) {
  const doc = structuredClone(content);
  const nodes = [...textNodes(doc.root)];
  const hits = nodes.reduce((n, t) => n + countOccurrences(t.text, from), 0);
  if (hits === 0) {
    const present = nodes.some((t) => t.text.includes(to));
    return { status: present ? 'already' : 'not-found' };
  }
  if (hits > 1) return { status: 'ambiguous' };
  const node = nodes.find((t) => t.text.includes(from));
  node.text = node.text.replace(from, to);
  return { status: 'replaced', content: doc };
}

/**
 * Problems with a plan entry's lengths, as human-readable strings.
 * @param {{ title?: string, description?: string }} entry
 */
export function lengthProblems({ title, description }) {
  const problems = [];
  if (title !== undefined && title.length > MAX_TITLE) {
    problems.push(`title is ${title.length} chars (max ${MAX_TITLE})`);
  }
  if (description !== undefined && description.length > MAX_DESCRIPTION) {
    problems.push(
      `description is ${description.length} chars (max ${MAX_DESCRIPTION})`,
    );
  }
  return problems;
}

async function api(base, path, init = {}) {
  const res = await fetch(`${base}${path}`, {
    ...init,
    headers: { 'content-type': 'application/json', ...init.headers },
  });
  if (!res.ok) {
    throw new Error(
      `${init.method ?? 'GET'} ${path}: ${res.status} ${await res.text()}`,
    );
  }
  return res.json();
}

async function main() {
  const args = process.argv.slice(2);
  const apply = args.includes('--apply');
  const planIndex = args.indexOf('--plan');
  const planFile =
    planIndex === -1 ? 'scripts/blog-meta-plan.json' : args[planIndex + 1];
  const base = (
    process.env.PAYLOAD_URL ?? 'https://www.prestigeautobodyinc.com'
  ).replace(/\/$/, '');
  const plan = JSON.parse(readFileSync(planFile, 'utf8'));

  // Refuse to run a plan with over-length values at all.
  const invalid = plan
    .map((e) => [e, lengthProblems(e)])
    .filter(([, p]) => p.length);
  if (invalid.length) {
    for (const [e, p] of invalid) {
      console.error(`✗ /${e.locale}/blog/${e.slug}: ${p.join('; ')}`);
    }
    process.exit(1);
  }

  let auth = {};
  if (apply) {
    const { PAYLOAD_EMAIL: email, PAYLOAD_PASSWORD: password } = process.env;
    if (!email || !password) {
      console.error('--apply needs PAYLOAD_EMAIL and PAYLOAD_PASSWORD.');
      process.exit(1);
    }
    const { token } = await api(base, '/api/users/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    auth = { Authorization: `JWT ${token}` };
  }

  const totals = { changed: 0, unchanged: 0, missing: 0, failed: 0 };
  for (const entry of plan) {
    const { locale, slug } = entry;
    const label = `/${locale}/blog/${slug}`;
    const query = `/api/blog-posts?locale=${locale}&depth=0&limit=1&where[slug][equals]=${encodeURIComponent(slug)}`;
    const { docs } = await api(base, query, { headers: auth });
    if (!docs.length) {
      console.log(`✗ ${label}: post not found`);
      totals.missing += 1;
      continue;
    }
    const post = docs[0];
    const meta = { ...(post.meta ?? {}) };
    const update = {};
    const lines = [];

    for (const field of ['title', 'description']) {
      const next = entry[field];
      if (next === undefined || meta[field] === next) continue;
      lines.push(
        `  ${field}: ${JSON.stringify(meta[field] ?? null)} (${(meta[field] ?? '').length})`,
        `      → ${JSON.stringify(next)} (${next.length})`,
      );
      meta[field] = next;
      update.meta = meta;
    }

    let content = post.content;
    let entryFailed = false;
    for (const { from, to } of entry.replace ?? []) {
      const result = replaceText(content, from, to);
      if (result.status === 'replaced') {
        content = result.content;
        update.content = content;
        lines.push(
          `  body: ${JSON.stringify(from)}`,
          `      → ${JSON.stringify(to)}`,
        );
      } else if (result.status !== 'already') {
        lines.push(`  ✗ body: ${JSON.stringify(from)} (${result.status})`);
        entryFailed = true;
      }
    }

    if (entryFailed) totals.failed += 1;
    if (!Object.keys(update).length) {
      if (!entryFailed) {
        console.log(`= ${label}: already up to date`);
        totals.unchanged += 1;
      } else {
        console.log(`✗ ${label}`);
        lines.forEach((l) => console.log(l));
      }
      continue;
    }

    console.log(`${entryFailed ? '!' : '+'} ${label}`);
    lines.forEach((l) => console.log(l));
    totals.changed += 1;

    if (apply) {
      await api(base, `/api/blog-posts/${post.id}?locale=${locale}`, {
        method: 'PATCH',
        headers: auth,
        body: JSON.stringify(update),
      });
      console.log(`  saved ${label}`);
    }
  }

  console.log(
    `\n${apply ? 'Applied' : 'Dry run'}: ${totals.changed} to update, ${totals.unchanged} already up to date, ` +
      `${totals.missing} not found, ${totals.failed} with body replacements that did not apply.`,
  );
  if (!apply && totals.changed > 0) console.log('Re-run with --apply to save.');
  if (totals.missing || totals.failed) process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
