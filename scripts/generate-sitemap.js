#!/usr/bin/env node

/**
 * Generates public/sitemap.xml and public/robots.txt.
 * Usage: npm run generate:sitemap
 */
import fs from 'fs';

import { config, getSections, publicPath } from './lib/site-routes.js';

const { baseUrl } = config.portal;

const escapeXml = value =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const urls = getSections().flatMap(section =>
  section.routes.map(route => `${baseUrl}${route.path}`)
);

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url>\n    <loc>${escapeXml(url)}</loc>\n  </url>`).join('\n')}
</urlset>
`;

const robots = `User-Agent: *
Allow: /

Sitemap: ${baseUrl}/sitemap.xml
`;

fs.writeFileSync(publicPath('sitemap.xml'), sitemap);
fs.writeFileSync(publicPath('robots.txt'), robots);
console.log(`Wrote sitemap.xml (${urls.length} URLs) and robots.txt`);
