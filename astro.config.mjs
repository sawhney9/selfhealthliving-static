// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { readFileSync, readdirSync } from 'node:fs';

// Each post's date (or `updated:` if set) becomes its sitemap <lastmod>, so
// Google and Bing (which ChatGPT search draws on) know what is new or changed.
const lastmod = new Map();
for (const pillar of ['fuel', 'train', 'signals']) {
  const dir = new URL(`./src/content/${pillar}/`, import.meta.url);
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
    const fm = readFileSync(new URL(file, dir), 'utf8').split('---')[1] || '';
    const field = (k) => fm.match(new RegExp(`^${k}:\\s*"?([0-9]{4}-[0-9]{2}-[0-9]{2})`, 'm'))?.[1];
    const slug = fm.match(/^slug:\s*"?([^"\n]+)"?/m)?.[1]?.trim() || file.replace(/\.md$/, '');
    const date = field('updated') || field('date');
    if (date) lastmod.set(`https://selfhealthliving.com/${pillar}/${slug}/`, new Date(date).toISOString());
  }
}

// https://astro.build/config
export default defineConfig({
  site: 'https://selfhealthliving.com',
  // Signed-in pages (login, account) and the subscriber guides are noindex and stay out of the sitemap.
  integrations: [sitemap({
    filter: (page) => !/\/(login|account|reset\/(desi\/)?guide)\//.test(page),
    serialize: (item) => (lastmod.has(item.url) ? { ...item, lastmod: lastmod.get(item.url) } : item),
  })],
  vite: {
    plugins: [tailwindcss()],
    // Emit every script as a file instead of inlining small ones, so the
    // Content-Security-Policy in public/_headers can forbid inline scripts.
    build: { assetsInlineLimit: 0 }
  }
});