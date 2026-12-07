import { getCollection } from 'astro:content';
import { jewelryItems } from '../data/jewelry.js';
import { highIntentRoutes } from '../data/diamondTaxonomy.js';
import { allTags, getProductsByTag } from '../data/tagTaxonomy.js';
import { siteConfig } from '../data/siteConfig.js';

const baseUrl = siteConfig.url.replace(/\/$/, '');

const excludedRoutes = new Set([
  '/merchant-center-readiness/',
  '/google-shopping-readiness/',
  '/privacy/',
  '/thank-you/',
]);

const staticRoutes = [
  '/',
  '/collections/',
  '/tags/',
  '/about/',
  '/contact/',
  '/blog/',
  '/policies/',
  '/shipping-policy/',
  '/return-exchange-policy/',
  '/custom-order-policy/',
  '/certification-policy/',
  '/privacy-policy/',
  '/terms/',
  '/certification/',
  '/laboratory-grown-vs-natural-diamonds/',
  ...highIntentRoutes,
].filter((route) => !excludedRoutes.has(route));

const categoryRoutes = Array.from(
  new Set(jewelryItems.map((product) => `/collections/${product.category}/`))
);

const populatedTagRoutes = allTags
  .filter((tag) => getProductsByTag(jewelryItems, tag.slug).length > 0)
  .map((tag) => `/tags/${tag.slug}/`);

const escapeXml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

export async function GET() {
  const articles = await getCollection('articles');
  const todayIso = new Date().toISOString().split('T')[0];

  const entries = new Map();

  for (const route of [...staticRoutes, ...categoryRoutes, ...populatedTagRoutes]) {
    entries.set(route, todayIso);
  }

  for (const product of jewelryItems) {
    const route = `/collections/${product.category}/${product.id}/`;
    const lastmod =
      product.dateAdded instanceof Date && !Number.isNaN(product.dateAdded.getTime())
        ? product.dateAdded.toISOString().split('T')[0]
        : todayIso;
    entries.set(route, lastmod);
  }

  for (const article of articles) {
    const route = `/blog/${article.slug}/`;
    const lastmod =
      article.data?.pubDate instanceof Date && !Number.isNaN(article.data.pubDate.getTime())
        ? article.data.pubDate.toISOString().split('T')[0]
        : todayIso;
    entries.set(route, lastmod);
  }

  const urlsXml = Array.from(entries.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(
      ([route, lastmod]) =>
        `  <url>\n    <loc>${escapeXml(`${baseUrl}${route}`)}</loc>\n    <lastmod>${escapeXml(lastmod)}</lastmod>\n  </url>`
    )
    .join('\n');

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlsXml}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } }
  );
}
