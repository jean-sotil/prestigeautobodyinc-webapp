import type { MetadataRoute } from 'next';
import { BASE_URL } from '@/lib/seo';

/**
 * AI assistants' crawlers, named so the policy is explicit rather than left to
 * the `*` group. Search/answer bots fetch pages to cite them in replies; the
 * training bots feed model knowledge. All are allowed: being known to the
 * models is the point (AI discovery plan, Dec 2026).
 *
 * A crawler that matches a named group ignores `*` entirely, so every group
 * repeats the same allow/disallow lists.
 */
export const AI_CRAWLERS = [
  // OpenAI
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  // Anthropic
  'Claude-SearchBot',
  'Claude-User',
  'ClaudeBot',
  // Perplexity
  'PerplexityBot',
  'Perplexity-User',
  // Google Gemini / AI Overviews and Apple Intelligence (training opt-in tokens)
  'Google-Extended',
  'Applebot-Extended',
  // Microsoft Copilot runs on Bing's index
  'Bingbot',
  // Others
  'Amazonbot',
  'meta-externalagent',
  'DuckAssistBot',
  'MistralAI-User',
  'CCBot',
] as const;

export const ALLOW = ['/', '/_next/']; // /_next/ holds render-critical CSS/JS
export const DISALLOW = ['/api/', '/admin/', '/payload/'];

export default function robots(): MetadataRoute.Robots {
  const baseUrl = BASE_URL.replace(/\/$/, '');

  return {
    rules: [
      { userAgent: '*', allow: ALLOW, disallow: DISALLOW },
      { userAgent: [...AI_CRAWLERS], allow: ALLOW, disallow: DISALLOW },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
