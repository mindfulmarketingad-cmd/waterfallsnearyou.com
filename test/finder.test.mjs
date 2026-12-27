import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { weightedRating } from '../src/lib/rank.mjs';
import { topWaterfallsByState } from '../src/lib/top-by-state.mjs';
import { loadData } from '../src/lib/core.mjs';
import { publishedListing } from '../src/lib/publish.mjs';
import { isIndexable } from '../src/lib/indexing.mjs';
import { geoFromRequest } from '../api/geo.js';

test('weighted rating matches the stated formula', () => {
  assert.equal(weightedRating(5, 1), (5 * 1 + 4.2 * 20) / (1 + 20));
  assert.ok(weightedRating(4.8, 2000) > weightedRating(5, 1));
  assert.equal(weightedRating(0, 10), 0);
});

test('top 10 lists use real published waterfall pages and existing state URLs', () => {
  const { listings, states } = loadData();
  const published = new Set(listings.filter(publishedListing).map((l) => l.url));
  const stateUrls = new Set(states.map((s) => s.url));
  const groups = topWaterfallsByState();
  assert.equal(groups.length, states.length);
  for (const group of groups) {
    assert.ok(stateUrls.has(group.url), group.url);
    assert.ok(group.items.length <= 10);
    for (const item of group.items) {
      assert.equal(item.published, true);
      assert.ok(published.has(item.href), item.href);
    }
    for (let i = 1; i < group.items.length; i++) {
      assert.ok(group.items[i - 1].weighted >= group.items[i].weighted || group.items[i - 1].rating === 0);
    }
  }
});

test('/nearme is noindex and omitted from sitemap sources', () => {
  assert.equal(isIndexable('/nearme'), false);
  const sitemap = readFileSync('src/pages/sitemap.xml.ts', 'utf8');
  assert.equal(sitemap.includes('/nearme'), false);
  const page = readFileSync('src/pages/nearme.astro', 'utf8');
  assert.match(page, /noindex=\{true\}/);
});

test('geo endpoint decodes Vercel city headers', () => {
  const request = {
    headers: {
      get(name) {
        return {
          'x-vercel-ip-latitude': '45.5152',
          'x-vercel-ip-longitude': '-122.6784',
          'x-vercel-ip-city': 'Portland',
          'x-vercel-ip-country-region': 'OR',
          'x-vercel-ip-country': 'US',
        }[name] || '';
      },
    },
  };
  assert.deepEqual(geoFromRequest(request), {
    lat: 45.5152,
    lng: -122.6784,
    city: 'Portland',
    region: 'OR',
    country: 'US',
  });
  const encoded = {
    headers: {
      get(name) {
        return {
          'x-vercel-ip-latitude': '40.7',
          'x-vercel-ip-longitude': '-74.0',
          'x-vercel-ip-city': 'New%20York',
          'x-vercel-ip-country-region': 'NY',
          'x-vercel-ip-country': 'US',
        }[name] || '';
      },
    },
  };
  assert.equal(geoFromRequest(encoded).city, 'New York');
  assert.deepEqual(geoFromRequest({ headers: { get: () => '' } }), { error: 'unavailable' });
});

test('homepage title and h1 stay static for Googlebot', () => {
  const home = readFileSync('src/pages/index.astro', 'utf8');
  assert.match(home, /Waterfalls Near Me \| Find Local Waterfalls Instantly/);
  assert.match(home, /<h1>Find Waterfalls Near Me<\/h1>/);
  assert.equal(home.includes('SearchForm'), false);
});
