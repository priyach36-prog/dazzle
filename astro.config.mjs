// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const excludedFromSitemap = new Set([
  'https://mydazzle.in/thank-you/',
  'https://mydazzle.in/merchant-center-readiness/',
  'https://mydazzle.in/google-shopping-readiness/',
  'https://mydazzle.in/privacy/',
  'https://mydazzle.in/what-are-lab-grown-diamonds/',
  'https://mydazzle.in/diamond-grading/',
  'https://mydazzle.in/diamond-buyer-guide/',
  'https://mydazzle.in/diamond-rarity/',
  'https://mydazzle.in/diamond-prices-fall/',
]);

export default defineConfig({
  site: 'https://mydazzle.in',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      filter: (page) => !excludedFromSitemap.has(page),
    }),
  ],
});
