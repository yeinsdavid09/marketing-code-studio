// Open to search engines and AI crawlers (GPTBot, ClaudeBot, PerplexityBot... all match *).
// /admin/ is not listed on purpose: it carries a noindex tag, and crawlers must be able
// to read the page to see it.
import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const lines = ['User-agent: *', 'Allow: /'];
  if (site) lines.push('', `Sitemap: ${new URL('sitemap-index.xml', site).href}`);
  return new Response(`${lines.join('\n')}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
