/**
 * Public routes of the portal, built from config/lgu.config.json and src/data.
 * Shared by generate-sitemap.js and generate-llms-txt.js.
 *
 * Keep in step with src/App.tsx. Disabled modules are left out.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');

const readJson = file =>
  JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));

export const publicPath = file => path.join(ROOT, 'public', file);

export const config = readJson('config/lgu.config.json');

const withSlug = (base, items, nameKey) =>
  items
    .filter(item => item.slug)
    .map(item => ({
      title: item[nameKey] ?? item.slug,
      path: `${base}/${encodeURIComponent(item.slug)}`,
    }));

/** @returns {{ title: string, routes: { title: string, path: string }[] }[]} */
export function getSections() {
  const { features, services } = config;
  const { categories } = readJson('src/data/service_categories.json');

  const sections = [
    {
      title: 'Main pages',
      routes: [
        { title: 'Home', path: '/' },
        { title: 'About', path: '/about' },
        { title: 'Contribute', path: '/contribute' },
        { title: 'Join us', path: '/join-us' },
        { title: 'Contact', path: '/contact' },
        { title: 'Accessibility', path: '/accessibility' },
        { title: 'Terms of service', path: '/terms-of-service' },
        { title: 'Sitemap', path: '/sitemap' },
        { title: 'Weather', path: '/data/weather' },
        { title: 'Foreign exchange rates', path: '/data/forex' },
      ],
    },
    {
      title: 'Services',
      routes: [
        { title: 'All services', path: '/services' },
        ...categories.map(category => ({
          title: category.name,
          path: `/services?category=${category.slug}`,
        })),
        // Individual services are listed only once they are confirmed
        ...(services.verified
          ? withSlug(
              '/services',
              readJson('src/data/citizens-charter/merged-services.json'),
              'service'
            )
          : []),
      ],
    },
    {
      title: 'Government',
      routes: [
        { title: 'Elected officials', path: '/government/elected-officials' },
        { title: 'Departments', path: '/government/departments' },
        ...withSlug(
          '/government/departments',
          readJson('src/data/directory/departments.json'),
          'office_name'
        ),
        { title: 'Barangays', path: '/government/barangays' },
        ...withSlug(
          '/government/barangays',
          readJson('src/data/directory/barangays.json'),
          'barangay_name'
        ),
      ],
    },
  ];

  if (features.openLGU) {
    sections.push({
      title: 'Legislation (OpenLGU)',
      routes: [
        { title: 'Ordinances, resolutions, and orders', path: '/openlgu' },
        { title: 'Officials', path: '/openlgu/officials' },
        { title: 'Terms', path: '/openlgu/terms' },
      ],
    });
  }

  if (features.transparency) {
    sections.push({
      title: 'Transparency',
      routes: [
        { title: 'Overview', path: '/transparency' },
        ...(features.financialReports
          ? [{ title: 'Financial reports', path: '/transparency/financial' }]
          : []),
        { title: 'Procurement', path: '/transparency/procurement' },
        { title: 'DPWH projects', path: '/transparency/infrastructure' },
      ],
    });
  }

  if (features.statistics) {
    sections.push({
      title: 'Statistics',
      routes: [
        { title: 'Population', path: '/statistics' },
        { title: 'Income', path: '/statistics/municipal-income' },
        { title: 'Competitiveness', path: '/statistics/competitiveness' },
      ],
    });
  }

  return sections;
}
