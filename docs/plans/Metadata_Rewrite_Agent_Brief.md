# Agent Brief — Phase 3 Metadata Rewrite

**For** Claude Code, working in the Prestige Auto Body Next.js repo
**Date** December 17, 2026
**Parent plan** `claude/Organic_Ranking_Plan.md` §6 (Phase 3)
**Scope** Rewrite `title` and `description` metadata on the pages that already rank but don't earn clicks. One small redirect fix. No design changes, no new pages, no content rewrites.

---

## Context the agent needs

The site ranks well and converts badly. Over the 28 days to Dec 15 it took **16,411 impressions and 109 clicks — 0.66% CTR at average position 13.5**. At those positions CTR should be 3–5%. The gap is the SERP snippet, not the ranking.

**Already verified as correct — do not touch:**

- JSON-LD on area pages: `WebSite`, `AutoRepair` (with `provider` NAP and `areaServed` → City inside Montgomery County), `FAQPage`, `BreadcrumbList`. All well-formed.
- hreflang: `en-US` / `es-US` / `x-default`, reciprocal and correct.
- Canonicals: self-referencing; Google's selected canonical matches the declared one on both homepage variants.
- Locale redirects: `/certifications` → `/en/certifications` is a single-hop **308**. Unprefixed paths are handled.
- Sitemap: 176 URLs, 0 errors, 0 unprefixed entries.
- Area page content: genuinely city-specific (real roads, neighborhoods, ZIPs per city). Not doorway pages.

The area pages ship with good metadata already. **This brief is only about the older pages that predate that standard.**

---

## Task 1 — Collapse the root redirect chain

Current chain from the bare apex domain is two hops:

```
prestigeautobodyinc.com/  →  www.prestigeautobodyinc.com/  (308)
www.prestigeautobodyinc.com/  →  www.prestigeautobodyinc.com/en  (308)
```

Google follows this fine, so it is a minor optimisation, not a defect. Collapse it to one hop where the host redirect and the locale redirect can be combined — apex-with-no-path should go straight to `https://www.prestigeautobodyinc.com/en`. Leave deep paths alone: `prestigeautobodyinc.com/en/contact` should still reach `www.../en/contact` in one hop.

**Acceptance:** `curl -sIL https://prestigeautobodyinc.com/` shows exactly one 308 before the 200. No redirect loops. All existing deep-path redirects still resolve.

---

## Task 2 — Metadata rewrites

Apply via `generateMetadata` in each route. Rules:

- **Title ≤ 60 characters** so it doesn't truncate. Count them.
- **Description 140–155 characters.** Lead with the answer, not a restatement of the question.
- Do **not** append the brand to blog post titles — it wastes characters. Service pages keep `| Prestige Auto Body`.
- Every service page description ends with the phone number `(301) 578-8779`.
- Don't invent facts. Everything below is drawn from existing page content or the PRD.
- Leave `/en/blog/protect-new-car-paint-90-day-guide` alone — it already converts at 2.22%.

### Blog pages

| Route                                                     | Now                          | Target query                         | New title                                                     | New description                                                                                                                                                    |
| --------------------------------------------------------- | ---------------------------- | ------------------------------------ | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/en/blog/body-shop-vs-mechanic-signs`                    | 1,558 impr · pos 7.5 · 0.58% | body shop vs mechanic                | `Body Shop vs Mechanic: Which One Does Your Car Need?`        | Body shops fix structure, paint and panels; mechanics fix what makes the car run. How to tell which one your damage needs, and why picking wrong costs you.        |
| `/en/blog/clear-coat-repair-peeling-paint`                | 819 impr · pos 15.5 · 0.49%  | clear coat repair                    | `Can Peeling Clear Coat Be Repaired? What Actually Works`     | Clear coat can't be touched up once it peels — the panel has to be stripped and refinished. Why that is, what it costs, and how to stop it spreading.              |
| `/en/blog/what-to-do-insurance-estimate-too-low`          | 686 impr · pos 7.9 · 0.88%   | insurance repair estimate too low    | `Insurance Repair Estimate Too Low? Here's What to Do`        | A low estimate isn't final. Request a supplement, get an independent appraisal, and use your right to choose the shop. The steps that work in Maryland.            |
| `/en/blog/what-to-do-after-hitting-deer`                  | 470 impr · pos 18.2 · 0.43%  | hit a deer                           | `Hit a Deer? What to Do in the First Hour`                    | Call for a police report, photograph everything, then check for hidden radiator and sensor damage. Deer strikes are comprehensive claims — here's the process.     |
| `/en/blog/pre-scan-post-scan-collision-repair`            | 296 impr · pos 9.0           | diagnostic scanning collision repair | `Pre- and Post-Repair Scans: Why Your Car Needs Both`         | Modern cars store fault codes no visual inspection can find. Pre- and post-scans catch ADAS faults before you drive away, and insurers are required to cover them. |
| `/en/blog/what-is-an-auto-body-supplement`                | 282 impr · pos 19.5          | auto body supplement                 | `What Is a Repair Supplement, and Why Did Yours Take Longer?` | Hidden damage found after teardown goes on a supplement. It's normal, it isn't padding, and it's the usual reason a timeline moves. How approval works.            |
| `/en/blog/betterment-charges-auto-body-repair`            | 233 impr · pos 7.6           | betterment charges                   | `Betterment Charges: Why Your Insurer Billed You Extra`       | Betterment lets insurers charge you for parts that outlast the ones replaced — tires, batteries, suspension. When it's legitimate and when to push back.           |
| `/en/blog/drp-vs-independent-body-shop`                   | 233 impr · pos 8.8           | direct repair program                | `DRP vs Independent Body Shop: Who Works for You?`            | Direct repair programs are fast, but the shop answers to the insurer. Independents answer to you. The real trade-offs, and your legal right to choose.             |
| `/en/blog/aluminum-vs-steel-body-repair`                  | 231 impr · pos 7.5           | aluminum auto body repair            | `Aluminum vs Steel Repair: Why the Shop Must Be Certified`    | Aluminum panels need separate tools, a sealed bay and trained techs. Repair them like steel and you get corrosion. What to ask before handing over the keys.       |
| `/en/blog/plastic-bumper-repair-vs-replacement`           | 185 impr · pos 7.3           | plastic bumper repair                | `Plastic Bumper: Repair or Replace? How Shops Decide`         | Cracks under six inches usually repair; damaged mounting tabs and sensor housings usually don't. What drives the call, and what each option actually costs.        |
| `/en/blog/parking-lot-door-ding-repair`                   | 116 impr · pos 24.7          | door ding repair                     | `Door Dings: Paintless Dent Repair vs Bodywork`               | If the paint isn't broken, PDR fixes a ding in hours for a fraction of the cost. When it works, when it doesn't, and whether to involve insurance at all.          |
| `/en/blog/signs-hidden-structural-damage-minor-collision` | 84 impr · pos 11.1           | hidden structural damage             | `Hidden Structural Damage After a Minor Collision`            | Uneven panel gaps, steering that pulls, doors that stick. Even low-speed impacts bend a unibody. The signs that mean you need a frame measurement.                 |

### Service pages

| Route                    | Now                                | New title                                                     | New description                                                                                                                                                 |
| ------------------------ | ---------------------------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/en/collision-repair`   | 151 impr · pos 20 · **0 clicks**   | `Collision Repair in Silver Spring, MD \| Prestige Auto Body` | I-CAR Gold Class collision repair backed by a lifetime warranty. Free estimates, we handle the insurance claim, 24/7 towing. Silver Spring, MD. (301) 578-8779. |
| `/en/towing`             | 194 impr · pos 12.0 · **0 clicks** | `24/7 Towing & Overnight Drop-Off \| Silver Spring, MD`       | Accident towing at any hour, straight to our Silver Spring shop, with secure overnight drop-off. One call covers the tow and the repair. (301) 578-8779.        |
| `/en/car-wash-detailing` | 197 impr · pos 12.7                | `Auto Detailing & Hand Car Wash in Silver Spring, MD`         | Interior and exterior detailing, paint correction and hand washing from the team that refinishes collision work. Silver Spring, MD. (301) 578-8779.             |

### Task 3 — Fix the English slug on a Spanish route

`/es/blog/what-is-car-insurance-deductible` is an English slug on a Spanish path, and it is the single worst performer on the site: **403 impressions, 0 clicks, position 14.1.**

1. Rename the route to `/es/blog/que-es-el-deducible-del-seguro-de-auto`.
2. Add a permanent redirect from the old path.
3. Update the hreflang pair on the English counterpart to point at the new URL.
4. New title: `¿Qué es el deducible del seguro de auto?`
5. New description: `Cuánto paga usted y cuánto paga la aseguradora, cuándo se cobra el deducible y qué pasa si el accidente no fue su culpa. Explicado para conductores en Maryland.`

Then audit the rest of `/es/blog/*` for the same problem — `/es/blog/right-to-choose-auto-body-shop` is at least one more. Fix whatever in the n8n → Payload pipeline lets English slugs reach Spanish routes, or this recurs every week.

---

## Acceptance criteria

- [ ] Every new title ≤ 60 characters, every description 140–155. Verify programmatically, don't eyeball it.
- [ ] No duplicate titles or descriptions anywhere in the build.
- [ ] `/es` pages carry Spanish metadata, not translated-sounding English.
- [ ] Apex redirect is one hop; no deep-path redirect regressed.
- [ ] Spanish slug renamed with a working permanent redirect, hreflang updated both ways.
- [ ] Sitemap regenerates cleanly with the renamed URL and no leftover entry for the old one.
- [ ] Build passes, Lighthouse SEO stays at 100.

## Out of scope

Body copy, layout, new pages, schema changes, anything touching the area pages. If something here conflicts with what's in the repo, stop and flag it rather than guessing.

---

_Query and performance figures from Google Search Console, 28 days to December 15, 2026. Technical verification performed December 17, 2026._
