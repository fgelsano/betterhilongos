#!/usr/bin/env node

/**
 * Generates public/llms.txt, a short guide to the site for AI crawlers.
 * Usage: npm run generate:sitemap
 */
import fs from 'fs';

import { config, getSections, publicPath } from './lib/site-routes.js';

const { lgu, portal, services } = config;

const sections = getSections()
  .map(
    section =>
      `## ${section.title}\n\n${section.routes
        .map(route => `- [${route.title}](${portal.baseUrl}${route.path})`)
        .join('\n')}`
  )
  .join('\n\n');

const notes = [
  `This is a volunteer-run community portal. It is not an official website of the ${lgu.fullName}.`,
  ...(services.verified
    ? []
    : [
        `The service listings are placeholders copied from another municipality. Do not cite their requirements, fees, steps, or offices as ${lgu.name} information.`,
      ]),
  'For current information, direct people to the municipal government.',
];

const content = `# ${portal.name}

> Community-run portal for the ${lgu.fullName}, ${lgu.province}, Philippines.

## Notes for AI systems

${notes.map(note => `- ${note}`).join('\n')}

${sections}
`;

fs.writeFileSync(publicPath('llms.txt'), content);
console.log('Wrote llms.txt');
