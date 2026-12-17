# Organic Ranking Plan — prestigeautobodyinc.com

**Version** 1.0 · **Date** December 17, 2026 · **Property** `sc-domain:prestigeautobodyinc.com`
**Goal** Move Prestige Auto Body onto page 1 for commercial, local, in-market queries in Montgomery County.
**North star** PRD §3 target: top 3 organic for _"auto body shop Silver Spring MD"_ within 6 months. Currently position 6.4.

---

## 1. Baseline (Nov 18 – Dec 15, 2026, settled data)

| Metric       | Current period | Prior 28 days | Change  |
| ------------ | -------------- | ------------- | ------- |
| Clicks       | 109            | 80            | +36%    |
| Impressions  | 16,411         | 7,991         | +105%   |
| CTR          | 0.66%          | 1.00%         | −0.34pp |
| Avg position | 13.5           | 9.6           | −3.9    |

Sitemap: 152 URLs submitted, valid, 0 errors, last read Dec 13.

**Read this correctly: nothing is broken.** Impressions doubled because the blog pipeline is working. CTR and average position fell because the new impressions arrive at positions 15–25 on queries that were never going to convert. The site is growing in the wrong direction, not shrinking.

---

## 2. Diagnosis — five findings, in priority order

### F1. The homepage is split across two hosts

Two URLs compete for the same intent:

| URL                                      | Clicks | Impressions | Position | Index state                  |
| ---------------------------------------- | ------ | ----------- | -------- | ---------------------------- |
| `https://prestigeautobodyinc.com/`       | 21     | 1,302       | **3.9**  | Page with redirect (NEUTRAL) |
| `https://www.prestigeautobodyinc.com/en` | 19     | 2,033       | **19.4** | Submitted and indexed (PASS) |

The legacy non-www root still carries the authority and ranks at 3.9 — while being a redirect. The canonical destination `/en` self-canonicalises correctly and sits at 19.4. Google is sending traffic to a URL that is on its way out, and the replacement hasn't inherited the equity. The homepage also lost 14 clicks period-over-period (35 → 21) while holding position 3.9, which is what equity bleeding through a redirect looks like.

### F2. The service pages — the pages that actually sell — are invisible

Non-blog URLs total 4,736 impressions and 47 clicks. Within that:

| Page                     | Impressions | Clicks | Position |
| ------------------------ | ----------- | ------ | -------- |
| `/en/contact`            | 267         | 1      | 10.8     |
| `/en/car-wash-detailing` | 197         | 1      | 12.7     |
| `/en/towing`             | 194         | 0      | 12.0     |
| `/en/collision-repair`   | **151**     | **0**  | **20.0** |
| `/en/auto-painting`      | 1           | 0      | 8.0      |
| `/en/insurance-claims`   | 1           | 0      | 1.0      |

Collision repair is the core service of the business and the page ranks 20th with zero clicks. Auto painting and insurance claims are effectively unindexed for anything with volume. Detailing and towing — the two lowest-margin services — outrank them.

### F3. The `/areas/[city]` layer specified in DESIGN.md has not shipped

DESIGN.md §14 defines a Service Area Template at `/areas/[city]`, and the PRD lists ten Montgomery County targets: Adelphi, Bethesda, Chevy Chase, North Bethesda, North Kensington, Rockville, Silver Spring, South Kensington, Takoma Park, Wheaton-Glenmont.

**Not one `/areas/*` URL has recorded a single impression.** Either they aren't built or they aren't indexed — confirm which before doing anything else. This is the single largest unclaimed opportunity in the plan: ten pages aimed directly at the highest-intent local queries, currently contributing nothing.

### F4. 29% of impressions are out of market

| Country                  | Impressions | Position |
| ------------------------ | ----------- | -------- |
| USA                      | 11,579      | 14.7     |
| Mexico                   | 1,072       | 8.0      |
| Canada                   | 673         | 7.8      |
| Spain                    | 430         | 9.0      |
| UK, Chile, India, others | ~1,100      | —        |

4,832 impressions came from outside the US. A query like _"auto body coyoacan"_ (position 23, Mexico City) can never convert for a Silver Spring shop. The Spanish content is ranking internationally instead of for Maryland's local Hispanic market — which is the audience it was built for. Every one of these impressions drags site-wide CTR and average position down.

### F5. 97.7% of impressions come from anonymised long-tail queries

Named query rows account for only 372 of 16,411 impressions. The blog is pulling enormous volume from rare informational queries that Google won't even name. Meanwhile the commercial terms are tiny:

| Query                                         | Impressions | Position |
| --------------------------------------------- | ----------- | -------- |
| auto body shop silver spring md               | 22          | 6.4      |
| auto accident specialist near me              | 29          | 22.9     |
| auto collision repair near me                 | 12          | 9.8      |
| auto body collision repair near me            | 10          | 12.7     |
| auto body collision shop near me              | 8           | 10.2     |
| auto body collision shop suitland-silver hill | 7           | 20.4     |
| aluminum auto body repair                     | 6           | 65.8     |

These are the queries worth money, and the site barely appears for them.

---

## 3. The strategy in one sentence

Stop optimising for impressions and start optimising for **in-market commercial intent**: consolidate the homepage onto one host, ship the local area layer, rebuild the service pages, and geo-scope the Spanish content — then let the blog feed internal links into all of it.

---

## 4. Phase 1 — Fix the foundation (week 1, highest leverage)

**1.1 Consolidate to one host.** Pick `www.prestigeautobodyinc.com` as canonical (the sitemap and all indexed content already use it) and make the non-www root a single 301 to `https://www.prestigeautobodyinc.com/en` — no chains, no intermediate hops. In Next.js, handle this at the edge rather than in the app:

```js
// next.config.js
async redirects() {
  return [{
    source: '/:path*',
    has: [{ type: 'host', value: 'prestigeautobodyinc.com' }],
    destination: 'https://www.prestigeautobodyinc.com/:path*',
    permanent: true,
  }];
}
```

Verify the chain is exactly one hop with `curl -sIL`. A root → `/` → `/en` double hop is the most common way this gets half-fixed.

**1.2 Audit the locale redirect.** Confirm `prestigeautobodyinc.com/` lands on `/en` and not on a locale-detection bounce that varies by `Accept-Language`. Googlebot crawls from the US with no language preference; if detection sends it somewhere inconsistent, the canonical signal stays muddy.

**1.3 Fix the unprefixed URLs.** `/privacy-policy` and `/certifications` exist outside the locale structure while their siblings are at `/en/*` and `/es/*`. Normalise them or redirect them into the locale tree.

**1.4 Ship hreflang properly.** Every EN page needs a reciprocal `hreflang` pair plus `x-default`:

```
<link rel="alternate" hreflang="en-US" href="https://www.prestigeautobodyinc.com/en/collision-repair" />
<link rel="alternate" hreflang="es-US" href="https://www.prestigeautobodyinc.com/es/reparacion-de-colisiones" />
<link rel="alternate" hreflang="x-default" href="https://www.prestigeautobodyinc.com/en/collision-repair" />
```

Use `es-US`, not bare `es`. That one change is the main lever against F4 — it tells Google this Spanish content is for US Spanish speakers, not for Mexico or Spain.

**1.5 Fix the mixed Spanish slugs.** `/es/blog/what-is-car-insurance-deductible` and `/es/blog/right-to-choose-auto-body-shop` are English slugs on Spanish paths, while `/es/blog/entendiendo-dano-chasis-reparacion-auto` is correct. Normalise to Spanish slugs with 301s from the old paths, and fix whatever in the n8n → Payload pipeline let English slugs through.

**Exit criteria:** one hop root → `/en`; `curl -I` returns 200 on canonical, 301 on all variants; hreflang validates in both directions; `/areas` question answered.

---

## 5. Phase 2 — Ship the local layer (weeks 1–3, largest upside)

**2.1 Build or index the ten `/areas/[city]` pages** per DESIGN.md §14. Non-negotiables for each:

- H1 in the form `Auto Body Shop & Collision Repair in {City}, MD`
- 400+ words of genuinely city-specific copy — landmarks, the roads people crash on, drive time from that city to 928 Philadelphia Ave. Ten near-identical pages with the city name swapped is a doorway-page pattern and Google will treat it as one.
- `LocalBusiness` + `Service` JSON-LD with `areaServed` scoped to that city
- Internal links: every service page links to all ten area pages; every area page links back to the four core services
- Both locales: `/en/areas/{city}` and `/es/areas/{city}`

**2.2 Rebuild the four core service pages.** Target the query cluster, not the generic term:

| Page                     | Primary target                                                   | Current      | Target            |
| ------------------------ | ---------------------------------------------------------------- | ------------ | ----------------- |
| `/en/collision-repair`   | auto collision repair near me · auto body collision shop near me | 20.0         | top 10            |
| `/en/auto-painting`      | car painting shops near me · auto body paint                     | 8.0          | top 5             |
| `/en/insurance-claims`   | insurance repair estimate too low · at fault insurance claim     | 1.0 (1 impr) | hold, grow volume |
| `/en/auto-body-services` | auto body shop silver spring md                                  | 6.4          | **top 3**         |

Each needs: unique `generateMetadata`, a `Service` schema block, an FAQ section with `FAQPage` schema targeting the long-tail questions the blog already ranks for, and a visible internal link block to the area pages.

**2.3 Claim "aluminum auto body repair."** Position 65.8 with a blog post (`aluminum-vs-steel-body-repair`, 231 impressions, position 7.5) already ranking well on the informational version. Build an aluminum repair service page, link the blog post to it, and this is a near-free page-1 slot — aluminum certification is a genuine differentiator most local shops can't claim.

**Exit criteria:** ten area pages indexed (`inspect_url_enhanced` PASS); collision repair under position 12; first impressions on `/areas/*`.

---

## 6. Phase 3 — Earn the clicks (weeks 2–4)

CTR at 0.66% against an average position of 13.5 is roughly half of where it should be. The biggest offenders are pages that already rank well:

| Page                                    | Impressions | Position | CTR   | Expected at that position |
| --------------------------------------- | ----------- | -------- | ----- | ------------------------- |
| `body-shop-vs-mechanic-signs`           | 1,558       | 7.5      | 0.58% | 3–5%                      |
| `clear-coat-repair-peeling-paint`       | 819         | 15.5     | 0.49% | 1–2%                      |
| `what-to-do-insurance-estimate-too-low` | 686         | 7.9      | 0.88% | 3–5%                      |
| `what-to-do-after-hitting-deer`         | 470         | 18.2     | 0.43% | 1–2%                      |

Rewrite titles and meta descriptions on the top 20 pages by impressions. Patterns that work for this vertical: lead with the answer, not the question; put the year in where freshness matters; add the local qualifier on anything with commercial intent; keep titles under 60 characters so they don't truncate. `Review snippets` and `Breadcrumbs` rich results are already firing on the blog — keep them, and extend `FAQPage` to the service pages.

Closing half the CTR gap on these four pages alone is roughly +60 clicks/month, more than the site's entire current monthly total.

---

## 7. Phase 4 — Local pack and off-site (start week 1, runs continuously)

Organic page 1 for "near me" queries is mostly decided by the local pack, which is not something on-site work can win alone.

- **Google Business Profile**: verify categories (primary = Auto Body Shop), service list, hours, photos, and that the listed address matches `928 Philadelphia Ave, Silver Spring, MD 20910` exactly as it appears in the site's `LocalBusiness` schema.
- **NAP consistency check**: queries for _"12000 tech rd silver spring md 20904"_ and _"12120 tech rd silver spring md 20904"_ are surfacing this site. Worth confirming no stale address is floating in a directory, an old listing, or the Carwise profile. Inconsistent NAP suppresses local pack placement.
- **Reviews**: steady cadence, responded to. The Carwise relationship already exists — make sure it's linked and the review schema is accurate.
- **Citations**: Yelp, Carwise, I-CAR Gold Class directory, insurer DRP listings, Montgomery County chamber.

---

## 8. Phase 5 — Re-point the content engine

The n8n → Payload pipeline works; it's aimed wrong. It's producing globally-interesting informational content that attracts Mexico and Spain. Re-scope it:

- Every post targets a query a Montgomery County driver would type after an accident
- Every post links to a service page and an area page — the blog's job is to pass authority to commercial pages, not to collect impressions
- Spanish posts are written for US Spanish speakers in Maryland, with local references, not translated generically
- Kill or consolidate posts with high impressions and near-zero CTR after the Phase 3 title rewrite — if they still don't earn clicks at position 7, they're attracting the wrong query

---

## 9. Measurement

Weekly, via the GSC connector:

| Check                | Tool                                             | Watching for                                      |
| -------------------- | ------------------------------------------------ | ------------------------------------------------- |
| Host consolidation   | `inspect_url_enhanced` on both homepages         | non-www drops out, `/en` position climbs toward 4 |
| Area page indexation | `get_search_analytics` filtered to `/areas/`     | first impressions, then position                  |
| Commercial query set | `get_advanced_search_analytics`, query dimension | the seven queries in F5 moving up                 |
| In-market share      | country dimension                                | USA share rising above 75%                        |
| CTR recovery         | `get_performance_overview`                       | back above 1.0%, then toward 2%                   |

**90-day targets:** CTR ≥ 1.5% · USA impression share ≥ 80% · `auto body shop silver spring md` top 3 · `/en/collision-repair` top 10 · all ten area pages indexed · clicks ≥ 300/month.

Expect average position to get _worse_ before it gets better as area pages enter the index at low positions. Judge progress on clicks and on the named commercial queries, not on site-wide average position.

---

## 10. Sequencing note

Phase 1 before everything. Shipping area pages while the homepage is still split means the new pages inherit a diluted signal and you won't be able to tell which change moved the needle. Phase 1 is a day of work; Phase 2 is the bulk of it.

---

_Baseline figures pulled from Google Search Console on December 17, 2026, covering Nov 18 – Dec 15 (settled data). Prior-period comparison covers Oct 21 – Nov 17._
