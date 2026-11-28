#!/usr/bin/env node
// Lighthouse report via the PageSpeed Insights API (v5).
//
// Runs Lighthouse from Google's servers (lab data) and collects real-user
// field data (CrUX) when Google has enough traffic for the URL/origin.
// Results are saved as dated JSON in reports/lighthouse/ and compared with the
// previous run, so scores can be tracked month over month.
//
// Usage:
//   node scripts/lighthouse-report.mjs                    # all pages, mobile + desktop
//   node scripts/lighthouse-report.mjs --strategy mobile  # mobile | desktop | both
//   node scripts/lighthouse-report.mjs --only blog        # pages whose name/path contains "blog"
//   node scripts/lighthouse-report.mjs --pages other.json --no-save
//
// Env:
//   PAGESPEED_API_KEY  Google API key (env or .env.local). Optional, but without
//                      it Google's anonymous quota is very small. Never printed.
//   SITE_URL           Defaults to https://www.prestigeautobodyinc.com

import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const API = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed';
const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'];
const OUT_DIR = join('reports', 'lighthouse');
const CONCURRENCY = 3;
const TIMEOUT_MS = 120_000;
const MAX_ATTEMPTS = 3;

// ---------- helpers ----------

function parseArgs(argv) {
  const args = {
    strategy: 'both',
    only: '',
    pages: 'scripts/lighthouse-pages.json',
    save: true,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--strategy') args.strategy = argv[++i];
    else if (a === '--only') args.only = (argv[++i] || '').toLowerCase();
    else if (a === '--pages') args.pages = argv[++i];
    else if (a === '--no-save') args.save = false;
    else if (a === '--help' || a === '-h') args.help = true;
    else throw new Error(`Unknown argument: ${a}`);
  }
  if (!['mobile', 'desktop', 'both'].includes(args.strategy)) {
    throw new Error(
      `--strategy must be mobile, desktop or both (got "${args.strategy}")`,
    );
  }
  return args;
}

function loadEnvLocal(name) {
  if (process.env[name]) return process.env[name].trim();
  if (!existsSync('.env.local')) return '';
  const match = readFileSync('.env.local', 'utf8').match(
    new RegExp(`^\\s*${name}\\s*=\\s*(.*)$`, 'm'),
  );
  if (!match) return '';
  return match[1].trim().replace(/^['"]|['"]$/g, '');
}

/** Remove the API key from any text before it is printed or saved. */
export function scrub(text, key) {
  let s = String(text);
  if (key) s = s.split(key).join('<redacted>');
  return s.replace(/([?&]key=)[^&\s"]+/g, '$1<redacted>');
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const round = (n, d = 0) =>
  n == null || Number.isNaN(n) ? null : Number(n.toFixed(d));

/** Turn a PSI v5 response into a compact, stable record. */
export function summarize(json) {
  const lr = json.lighthouseResult || {};
  const cats = lr.categories || {};
  const audits = lr.audits || {};
  const num = (id) => audits[id]?.numericValue;
  const score = (id) =>
    cats[id]?.score == null ? null : Math.round(cats[id].score * 100);

  const field = (exp) => {
    const m = exp?.metrics;
    if (!m) return null;
    const p = (k) => m[k]?.percentile;
    const c = (k) => m[k]?.category || null;
    return {
      overall: exp.overall_category || null,
      lcpMs: p('LARGEST_CONTENTFUL_PAINT_MS') ?? null,
      lcpRating: c('LARGEST_CONTENTFUL_PAINT_MS'),
      inpMs: p('INTERACTION_TO_NEXT_PAINT') ?? null,
      inpRating: c('INTERACTION_TO_NEXT_PAINT'),
      // CrUX reports CLS multiplied by 100.
      cls:
        p('CUMULATIVE_LAYOUT_SHIFT_SCORE') == null
          ? null
          : p('CUMULATIVE_LAYOUT_SHIFT_SCORE') / 100,
      clsRating: c('CUMULATIVE_LAYOUT_SHIFT_SCORE'),
      fcpMs: p('FIRST_CONTENTFUL_PAINT_MS') ?? null,
      ttfbMs: p('EXPERIMENTAL_TIME_TO_FIRST_BYTE') ?? null,
    };
  };

  const urlField = json.loadingExperience;
  // PSI falls back to origin data and marks it via `origin_fallback`.
  const hasUrlField = urlField?.metrics && !urlField.origin_fallback;

  return {
    finalUrl: lr.finalDisplayedUrl || lr.finalUrl || json.id || null,
    lighthouseVersion: lr.lighthouseVersion || null,
    fetchTime: lr.fetchTime || null,
    scores: {
      performance: score('performance'),
      accessibility: score('accessibility'),
      bestPractices: score('best-practices'),
      seo: score('seo'),
    },
    lab: {
      fcpMs: round(num('first-contentful-paint')),
      lcpMs: round(num('largest-contentful-paint')),
      tbtMs: round(num('total-blocking-time')),
      cls: round(num('cumulative-layout-shift'), 3),
      speedIndexMs: round(num('speed-index')),
    },
    fieldUrl: hasUrlField ? field(urlField) : null,
    fieldOrigin: field(json.originLoadingExperience),
    runtimeError: lr.runtimeError?.message || null,
    performanceError:
      cats.performance?.score == null ? perfError(json) || 'unknown' : null,
  };
}

/** Why Performance has no score (e.g. "NO_LCP"), if Lighthouse says. */
export function perfError(json) {
  const lr = json.lighthouseResult || {};
  if (lr.runtimeError?.code) return lr.runtimeError.code;
  const refs = lr.categories?.performance?.auditRefs || [];
  for (const { id } of refs) {
    const msg = lr.audits?.[id]?.errorMessage;
    if (msg) return msg;
  }
  return lr.audits?.['largest-contentful-paint']?.errorMessage || null;
}

async function runPsi(url, strategy, key) {
  const qs = new URLSearchParams({ url, strategy });
  for (const c of CATEGORIES) qs.append('category', c);
  if (key) qs.set('key', key);

  let lastErr;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(`${API}?${qs}`, { signal: ctrl.signal });
      const body = await res.text();
      if (res.ok) {
        const json = JSON.parse(body);
        // Lighthouse sometimes fails to detect the LCP element (NO_LCP) and
        // returns no Performance score. It is intermittent, so retry.
        if (
          json.lighthouseResult?.categories?.performance?.score == null &&
          attempt < MAX_ATTEMPTS
        ) {
          lastErr = new Error(perfError(json) || 'no performance score');
          await sleep(3000);
          continue;
        }
        return json;
      }
      let msg = `HTTP ${res.status}`;
      try {
        msg += `: ${JSON.parse(body).error?.message ?? ''}`;
      } catch {}
      lastErr = new Error(msg);
      // Only retry on rate limits and server errors.
      if (res.status !== 429 && res.status < 500) break;
    } catch (e) {
      lastErr =
        e.name === 'AbortError'
          ? new Error(`timeout after ${TIMEOUT_MS / 1000}s`)
          : e;
    } finally {
      clearTimeout(timer);
    }
    if (attempt < MAX_ATTEMPTS) await sleep(5000 * attempt);
  }
  throw new Error(scrub(lastErr?.message ?? 'unknown error', key));
}

async function pool(items, size, worker) {
  const results = new Array(items.length);
  let next = 0;
  const runners = Array.from(
    { length: Math.min(size, items.length) },
    async () => {
      while (next < items.length) {
        const i = next++;
        results[i] = await worker(items[i], i);
      }
    },
  );
  await Promise.all(runners);
  return results;
}

function latestPrevious(dir, excludeFile) {
  if (!existsSync(dir)) return null;
  const files = readdirSync(dir)
    .filter((f) => /^\d{4}-\d{2}-\d{2}.*\.json$/.test(f) && f !== excludeFile)
    .sort();
  if (!files.length) return null;
  const file = files[files.length - 1];
  try {
    return { file, data: JSON.parse(readFileSync(join(dir, file), 'utf8')) };
  } catch {
    return null;
  }
}

const fmtDelta = (now, prev) => {
  if (now == null || prev == null) return '';
  const d = now - prev;
  return d === 0 ? ' (=)' : ` (${d > 0 ? '+' : ''}${d})`;
};
const ms = (v) =>
  v == null ? '–' : v >= 1000 ? `${(v / 1000).toFixed(1)}s` : `${v}ms`;

// ---------- main ----------

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(
      readFileSync(new URL(import.meta.url), 'utf8')
        .split('\n')
        .slice(1, 18)
        .join('\n'),
    );
    return;
  }

  const site = (
    process.env.SITE_URL || 'https://www.prestigeautobodyinc.com'
  ).replace(/\/$/, '');
  const key = loadEnvLocal('PAGESPEED_API_KEY');
  if (!key)
    console.warn(
      '⚠ PAGESPEED_API_KEY not found: using the anonymous quota (may fail with 429).',
    );

  const pages = JSON.parse(readFileSync(args.pages, 'utf8')).filter(
    (p) =>
      !args.only ||
      p.name.toLowerCase().includes(args.only) ||
      p.path.toLowerCase().includes(args.only),
  );
  if (!pages.length) throw new Error('No pages matched.');

  const strategies =
    args.strategy === 'both' ? ['mobile', 'desktop'] : [args.strategy];
  const jobs = pages.flatMap((p) =>
    strategies.map((s) => ({ ...p, url: site + p.path, strategy: s })),
  );

  console.log(
    `Running ${jobs.length} PageSpeed tests (${pages.length} pages × ${strategies.join('+')})…\n`,
  );
  const started = Date.now();

  const results = await pool(jobs, CONCURRENCY, async (job) => {
    try {
      const data = summarize(await runPsi(job.url, job.strategy, key));
      console.log(
        `  ✔ ${job.strategy.padEnd(7)} ${job.name}  perf ${data.scores.performance ?? `– (${data.performanceError})`}`,
      );
      return {
        name: job.name,
        path: job.path,
        url: job.url,
        strategy: job.strategy,
        ok: true,
        ...data,
      };
    } catch (e) {
      const error = scrub(e.message, key);
      console.log(`  ✖ ${job.strategy.padEnd(7)} ${job.name}  ${error}`);
      return {
        name: job.name,
        path: job.path,
        url: job.url,
        strategy: job.strategy,
        ok: false,
        error,
      };
    }
  });

  const runDate = new Date().toISOString();
  // YYYY-MM-DDTHHMM (UTC) so several runs on the same day never overwrite each other.
  const fileName = `${runDate.slice(0, 10)}T${runDate.slice(11, 13)}${runDate.slice(14, 16)}.json`;
  const prev = latestPrevious(OUT_DIR, fileName);
  const prevByKey = new Map(
    (prev?.data.results || []).map((r) => [`${r.path}|${r.strategy}`, r]),
  );

  for (const strategy of strategies) {
    const rows = results.filter((r) => r.strategy === strategy);
    console.log(
      `\n=== ${strategy.toUpperCase()} ${prev ? `(vs ${prev.file})` : ''}`,
    );
    const table = rows.map((r) => {
      if (!r.ok) return { Page: r.name, Error: r.error };
      const p = prevByKey.get(`${r.path}|${r.strategy}`)?.scores || {};
      return {
        Page: r.name,
        Perf:
          r.scores.performance == null
            ? `– (${r.performanceError})`
            : `${r.scores.performance}${fmtDelta(r.scores.performance, p.performance)}`,
        A11y: `${r.scores.accessibility}${fmtDelta(r.scores.accessibility, p.accessibility)}`,
        BP: `${r.scores.bestPractices}${fmtDelta(r.scores.bestPractices, p.bestPractices)}`,
        SEO: `${r.scores.seo}${fmtDelta(r.scores.seo, p.seo)}`,
        LCP: ms(r.lab.lcpMs),
        TBT: ms(r.lab.tbtMs),
        CLS: r.lab.cls ?? '–',
        'Field (URL)': r.fieldUrl ? r.fieldUrl.overall : 'no data',
      };
    });
    console.table(table);
  }

  const origin = results.find(
    (r) => r.ok && r.strategy === 'mobile' && r.fieldOrigin,
  )?.fieldOrigin;
  if (origin) {
    console.log(
      `\nReal users, whole site (CrUX, mobile, p75): ${origin.overall} · LCP ${ms(origin.lcpMs)} (${origin.lcpRating}) · ` +
        `INP ${ms(origin.inpMs)} (${origin.inpRating}) · CLS ${origin.cls} (${origin.clsRating})`,
    );
  } else if (results.some((r) => r.ok && r.strategy === 'mobile')) {
    console.log(
      '\nReal users (CrUX): Google has no field data for this site yet.',
    );
  }

  const failed = results.filter((r) => !r.ok).length;
  console.log(
    `\nDone in ${Math.round((Date.now() - started) / 1000)}s. ${jobs.length - failed} ok, ${failed} failed.`,
  );

  if (args.save) {
    mkdirSync(OUT_DIR, { recursive: true });
    const out = join(OUT_DIR, fileName);
    const payload = { runDate, site, strategies, results };
    // Defensive: the key must never end up on disk.
    const text = scrub(JSON.stringify(payload, null, 2), key);
    writeFileSync(out, text + '\n');
    console.log(`Saved ${out}`);
  }
  if (failed) process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  main().catch((e) => {
    console.error(`Error: ${e.message}`);
    process.exit(1);
  });
}
