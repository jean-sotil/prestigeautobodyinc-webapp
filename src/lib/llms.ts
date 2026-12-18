/**
 * /llms.txt and /llms-full.txt (https://llmstxt.org): plain-Markdown summaries
 * that AI assistants and their crawlers can read without parsing the site.
 *
 * Every fact here comes from the same sources the pages render: business.ts,
 * the English message file, the area copy and the CMS. Nothing is written
 * only for this file, so it cannot drift from what visitors see.
 */
import en from '../../messages/en.json';
import { AREAS } from '@/lib/areas';
import { BUSINESS_INFO, SHOP_PHONE_DISPLAY } from '@/lib/business';
import { PRODUCTION_URL } from '@/lib/seo';

export interface LlmsPost {
  slug: string;
  title: string;
  excerpt?: string | null;
}

type Faq = { question: string; answer: string };

const pages = en.services.pages;

export const SERVICES: Array<{
  name: string;
  path: string;
  summary: string;
  faqs: Faq[];
}> = [
  {
    name: 'Collision repair',
    path: '/en/collision-repair',
    summary: pages.collisionRepair.heroDescription,
    faqs: pages.collisionRepair.faqs,
  },
  {
    name: 'Auto body services',
    path: '/en/auto-body-services',
    summary: pages.autoBodyServices.heroDescription,
    faqs: pages.autoBodyServices.faqs,
  },
  {
    name: 'Auto painting',
    path: '/en/auto-painting',
    summary: pages.autoPainting.heroDescription,
    faqs: pages.autoPainting.faqs,
  },
  {
    name: 'Aluminum body repair',
    path: '/en/aluminum-repair',
    summary: pages.aluminumRepair.heroDescription,
    faqs: pages.aluminumRepair.faqs,
  },
  {
    name: 'Insurance claims',
    path: '/en/insurance-claims',
    summary: pages.insuranceClaims.heroDescription,
    faqs: pages.insuranceClaims.faqs,
  },
  {
    name: '24/7 towing',
    path: '/en/towing',
    summary: en.home.towing.description,
    faqs: [],
  },
  {
    name: 'Rental car assistance',
    path: '/en/rental-assistance',
    summary:
      'Rental car assistance while we repair your vehicle, coordinated with your insurance company.',
    faqs: [],
  },
  {
    name: 'Car wash and detailing',
    path: '/en/car-wash-detailing',
    summary: en.carWash.meta.description,
    faqs: [],
  },
];

const url = (path: string) => `${PRODUCTION_URL}${path}`;

function factLines(): string[] {
  const a = BUSINESS_INFO.address;
  return [
    `- Business: ${BUSINESS_INFO.name}`,
    `- Address: ${a.streetAddress}, ${a.addressLocality}, ${a.addressRegion} ${a.postalCode}`,
    `- Phone: ${SHOP_PHONE_DISPLAY}`,
    `- Email: ${BUSINESS_INFO.email}`,
    `- Hours: Monday–Friday 8:00–18:00, Saturday 8:00–12:00, closed Sunday; towing 24/7`,
    `- Founded: ${BUSINESS_INFO.foundingDate}`,
    `- Certification: I-CAR Gold Class shop every year since 2019; technicians hold several I-CAR Platinum-level certifications, renewed yearly`,
    `- Warranty: lifetime warranty on repairs`,
    `- Insurance: works with all insurers, including GEICO, State Farm, Allstate, Progressive, USAA and Nationwide`,
    `- Languages: website in English and Spanish (${url('/es')})`,
    `- Serves: Montgomery County and nearby Prince George's County, MD: ${AREAS.map((x) => x.name).join(', ')}`,
  ];
}

const intro = [
  `# ${BUSINESS_INFO.alternateName}`,
  '',
  '> Auto body and collision repair shop in Silver Spring, Maryland (Montgomery County), founded in 1997. I-CAR Gold Class since 2019, lifetime warranty on repairs, free estimates, all insurers accepted, 24/7 towing.',
  '',
];

export function buildLlmsTxt(posts: LlmsPost[]): string {
  return [
    ...intro,
    '## Key facts',
    ...factLines(),
    '',
    '## Services',
    ...SERVICES.map((s) => `- [${s.name}](${url(s.path)})`),
    '',
    '## Areas served',
    `- [All service areas](${url('/en/areas')})`,
    ...AREAS.map(
      (x) => `- [${x.name}, MD](${url(`/en/areas/${x.slug}`)}): ${x.county}`,
    ),
    '',
    '## Contact',
    `- [Get a free estimate](${url('/en/get-a-quote')})`,
    `- [Contact and directions](${url('/en/contact')})`,
    `- [Certifications](${url('/en/certifications')})`,
    `- [About the shop](${url('/en/about')})`,
    '',
    '## Profiles',
    `- [Google Business Profile](${BUSINESS_INFO.sameAs[1]})`,
    `- [Yelp](${BUSINESS_INFO.sameAs[2]})`,
    `- [Better Business Bureau](${BUSINESS_INFO.sameAs[3]})`,
    `- [Facebook](${BUSINESS_INFO.sameAs[0]})`,
    '',
    '## Guides',
    ...posts.map(
      (p) =>
        `- [${p.title}](${url(`/en/blog/${p.slug}`)})${p.excerpt ? `: ${p.excerpt}` : ''}`,
    ),
    '',
    '## Optional',
    `- [Full text of services, FAQs and areas](${url('/llms-full.txt')})`,
    `- [Spanish site](${url('/es')})`,
    `- [Sitemap](${url('/sitemap.xml')})`,
    '',
  ].join('\n');
}

export function buildLlmsFullTxt(): string {
  const c = en.certificationsPage;
  const out = [
    ...intro,
    '## Key facts',
    ...factLines(),
    '',
    '## Certifications',
    '',
    `Page: ${url('/en/certifications')}`,
    '',
    c.intro,
    '',
    c.icarBody,
    '',
    c.platinumBody,
    '',
  ];

  for (const s of SERVICES) {
    out.push(`## ${s.name}`, '', `Page: ${url(s.path)}`, '', s.summary, '');
    for (const f of s.faqs) out.push(`### ${f.question}`, '', f.answer, '');
  }

  out.push('## Areas served', '');
  for (const area of AREAS) {
    const c = area.copy.en;
    out.push(
      `### ${area.name}, MD (${area.county})`,
      '',
      `Page: ${url(`/en/areas/${area.slug}`)}`,
      '',
      c.intro,
      '',
      c.gettingHere,
      '',
    );
    for (const f of c.faqs) out.push(`**${f.question}** ${f.answer}`, '');
  }

  return out.join('\n');
}
