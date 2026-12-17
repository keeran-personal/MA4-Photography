import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { pageInfo, renderSeo, servicePaths, robotsText, sitemapXml } from './seo.js';
const html = await readFile('dist/index.html', 'utf8');
// Vite may remove HTML comments during build; replace the original SEO block in either case.
const template = html.includes('<!-- SEO:START -->') ? html : html.replace(/<title>[\s\S]*?<meta name="theme-color"/i, '<!-- SEO:START --><!-- SEO:END --><meta name="theme-color"');
for (const path of ['/', '/admin', ...servicePaths]) {
  const dir = `dist${path === '/' ? '' : path}`;
  await mkdir(dir, { recursive: true });
  await writeFile(`${dir}/index.html`, renderSeo(template, pageInfo(path)));
}
await writeFile('dist/robots.txt', robotsText());
await writeFile('dist/sitemap.xml', sitemapXml());
