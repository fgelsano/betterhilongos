import { describe, expect, it } from 'vitest';

import barangays from '@/data/directory/barangays.json';
import departments from '@/data/directory/departments.json';
import executive from '@/data/directory/executive.json';
import legislative from '@/data/directory/legislative.json';
import highlights from '@/data/about/highlights.json';
import history from '@/data/about/history.json';
import { footerNavigation, mainNavigation } from '@/data/navigation';
import income from '@/data/statistics/ari.json';
import population from '@/data/statistics/population.json';
import finances from '@/data/transparency/sre.json';
import en from '../../public/locales/en/common.json';
import fil from '../../public/locales/fil/common.json';

import { config } from './lguConfig';

const { features, lgu, services } = config;
const TEMPLATE_NAMES = /los ba[ñn]os|better ?lb|makiling|\buplb\b/i;

const menuLinks = mainNavigation.flatMap(item => [
  item.href,
  ...(item.children ?? []).map(child => child.href),
]);

describe('pages that need local data stay off until the data is local', () => {
  it.runIf(features.statistics)('statistics describe this LGU', () => {
    expect(population.meta.location.municipality).toBe(lgu.name);
    income.forEach(year => expect(year.location_info.lgu_name).toBe(lgu.name));
  });

  it.runIf(features.financialReports)(
    'financial reports describe this LGU',
    () => {
      finances.forEach(quarter =>
        expect(quarter.location_info.lgu_name).toBe(lgu.name)
      );
    }
  );

  it.runIf(features.history)('history describes this LGU', () => {
    expect(JSON.stringify([history, highlights])).not.toMatch(TEMPLATE_NAMES);
  });

  it('the menu only links to enabled pages', () => {
    expect(menuLinks.includes('/statistics')).toBe(features.statistics);
    expect(menuLinks.includes('/transparency/financial')).toBe(
      features.transparency && features.financialReports
    );
  });
});

describe('interface text', () => {
  // The unverified notice names the template LGU on purpose
  const withoutNotice = (locale: typeof en | typeof fil) => ({
    ...locale,
    services: { ...locale.services, unverifiedBody: '' },
  });

  it.each([
    ['English', en],
    ['Filipino', fil],
  ])('%s has no template names', (_language, locale) => {
    expect(JSON.stringify(withoutNotice(locale))).not.toMatch(TEMPLATE_NAMES);
  });

  it.skipIf(services.verified)('warns about unverified services', () => {
    expect(en.services.unverifiedBody).toContain(lgu.name);
    expect(fil.services.unverifiedBody).toContain(lgu.name);
  });

  it('footer has no empty links', () => {
    const links = [
      ...footerNavigation.mainSections.flatMap(section => section.links),
      ...footerNavigation.socialLinks,
    ];
    links.forEach(link => expect(link.href).toBeTruthy());
  });
});

describe('government directory', () => {
  const directory = { barangays, departments, executive, legislative };

  it('has no template names', () => {
    expect(JSON.stringify(directory)).not.toMatch(TEMPLATE_NAMES);
  });

  it.each(Object.entries(directory))('%s have unique slugs', (_name, items) => {
    const slugs = items.map(item => item.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});
