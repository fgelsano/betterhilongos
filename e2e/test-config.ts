/**
 * Shared Playwright test object.
 *
 *   import { test, expect } from './test-config';
 *
 * Import from here instead of @playwright/test. Every request that leaves the
 * site is answered from this file, so results never depend on live services,
 * and any uncaught error on a page fails the test.
 */

/* eslint-disable react-hooks/rules-of-hooks -- 'use' is from Playwright fixtures, not React */

import { readFileSync } from 'node:fs';

import { type Page, type Route, test as base, expect } from '@playwright/test';

const readJson = (path: string) => JSON.parse(readFileSync(path, 'utf8'));

/** Portal settings, so specs can follow the features this portal enables */
export const config = readJson('config/lgu.config.json');
export const features = config.features as Record<string, boolean>;

const pagination = { total: 1, limit: 50, offset: 0, has_more: false };
const document = {
  id: 'sample-document',
  type: 'ordinance',
  number: '2025-01',
  title: 'Sample ordinance',
  pdf_url: 'https://example.com/sample.pdf',
};

/** Replies for our own API, by path. Anything else gets a 404. */
const API: Record<string, unknown> = {
  '/api/weather': {
    hilongos: {
      name: 'Hilongos',
      coordinates: { lat: 10.3667, lon: 124.75 },
      weather: [{ icon: '01d', description: 'clear sky' }],
      main: { temp: 28, humidity: 75, pressure: 1012 },
      visibility: 10000,
      wind: { speed: 3.5, deg: 180 },
      hourly: [],
    },
  },
  '/api/admin/auth/session': {
    authenticated: true,
    user: {
      id: 1,
      login: 'sample-admin',
      name: 'Sample Admin',
      email: null,
      avatar_url: 'https://example.com/avatar.png',
    },
  },
  '/api/admin/stats': {
    review_queue: { total: 4, pending: 3, in_progress: 1, resolved: 0 },
    documents: { total: 12, pending_review: 2, processed: 10 },
    errors: { total: 5, recent: 1 },
    conflicts: { active: 6 },
    deletion_queue: { total: 0 },
  },
  '/api/admin/recent-activity': { items: [] },
  '/api/admin/documents': {
    documents: [
      {
        ...document,
        date_enacted: '2025-01-15',
        status: 'active',
        processed: 1,
        needs_review: 0,
        created_at: '2025-01-16T00:00:00Z',
        updated_at: '2025-01-16T00:00:00Z',
      },
    ],
    pagination,
  },
  '/api/admin/errors': {
    errors: [
      {
        id: 'sample-error',
        document_number: '2025-02',
        pdf_url: document.pdf_url,
        stage: 'parse',
        error_type: 'SampleError',
        error_message: 'Sample parse failure',
        timestamp: '2025-01-16T00:00:00Z',
      },
    ],
    total: 1,
  },
  '/api/admin/audit-logs': {
    logs: [
      {
        id: 'sample-log',
        performedBy: 'sample-admin',
        action: 'create_document',
        targetType: 'document',
        targetId: document.id,
        details: null,
        createdAt: '2025-01-16T00:00:00Z',
      },
    ],
    pagination: { page: 1, limit: 50, total: 1, totalPages: 1 },
  },
  '/api/admin/review-queue': {
    items: [
      {
        id: 'sample-review',
        item_type: 'document',
        item_id: document.id,
        issue_type: 'missing_title',
        description: 'Sample item needing review',
        source_type: 'pdf',
        source_url: null,
        status: 'pending',
        assigned_to: null,
        resolution: null,
        created_at: '2025-01-16T00:00:00Z',
        resolved_at: null,
        document,
      },
    ],
    pagination,
  },
  '/api/admin/reconcile': {
    items: [
      {
        id: 'sample-conflict',
        document_id: document.id,
        conflict_type: 'title',
        facebook_value: 'Sample title A',
        govph_value: 'Sample title B',
        resolved_value: null,
        status: 'unresolved',
        notes: null,
        created_at: '2025-01-16T00:00:00Z',
        resolved_at: null,
        document,
      },
    ],
    pagination,
  },
};

const SEARCH_INDEXES: Record<string, Record<string, unknown>[]> = {
  dpwh: readJson('e2e/fixtures/dpwh.json'),
  philgeps: readJson('e2e/fixtures/philgeps.json'),
  philgeps_organizations: [],
};

const PIXEL = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

const FOREX = {
  rates: [
    { country: 'United States', symbol: 'USD', phpEquivalent: 58.5 },
    { country: 'Japan', symbol: 'JPY', phpEquivalent: 0.39 },
  ],
};

/** Reply to a search the way Meilisearch would: every word has to match */
function searchReply(route: Route) {
  const index = new URL(route.request().url()).pathname.split('/')[2];
  const {
    q = '',
    filter = '',
    limit = 20,
    offset = 0,
  } = route.request().postDataJSON() ?? {};
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const statuses = [...filter.matchAll(/status = "([^"]+)"/g)].map(m => m[1]);

  const hits = (SEARCH_INDEXES[index] ?? []).filter(hit => {
    const text = JSON.stringify(hit).toLowerCase();
    return (
      words.every((word: string) => text.includes(word)) &&
      (statuses.length === 0 || statuses.includes(hit.status as string))
    );
  });
  return route.fulfill({
    json: {
      hits: hits.slice(offset, offset + limit),
      query: q,
      limit,
      offset,
      estimatedTotalHits: hits.length,
    },
    headers: { 'access-control-allow-origin': '*' },
  });
}

async function mockNetwork(page: Page) {
  await page.route(
    url => url.hostname !== 'localhost',
    route => {
      const request = route.request();
      const { hostname, pathname } = new URL(request.url());
      if (/\/indexes\/[^/]+\/search$/.test(pathname)) return searchReply(route);
      if (hostname === 'api.bettergov.ph' && pathname === '/forex') {
        return route.fulfill({ json: FOREX });
      }
      if (hostname === 'api.dpwh.bettergov.ph') {
        const project = SEARCH_INDEXES.dpwh.find(
          item => item.contractId === pathname.split('/').pop()
        );
        return project
          ? route.fulfill({ json: { data: project } })
          : route.fulfill({ status: 404, json: { error: 'Not found' } });
      }
      return request.resourceType() === 'image'
        ? route.fulfill({ contentType: 'image/png', body: PIXEL })
        : route.fulfill({ status: 204, body: '' });
    }
  );

  await page.route(
    url => url.hostname === 'localhost' && url.pathname.startsWith('/api/'),
    route => {
      const reply = API[new URL(route.request().url()).pathname];
      return reply
        ? route.fulfill({ json: reply })
        : route.fulfill({ status: 404, json: { error: 'Not mocked' } });
    }
  );
}

export const test = base.extend({
  page: async ({ page }, use) => {
    const pageErrors: string[] = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await mockNetwork(page);

    await use(page);

    expect(pageErrors, 'uncaught errors on the page').toEqual([]);
  },
});

/** Open a page and wait for its lazy-loaded content */
export async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator('#main-content h1').first()).toBeVisible();
}

export { expect, type Page };
