import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { loadData } from '../src/lib/core.mjs';
import { publishedListing } from '../src/lib/publish.mjs';
import { hasStayCoords } from '../src/lib/stay22.mjs';
import { hasListingCoords, listingMapLabel, googleMapsEmbedUrl } from '../src/lib/listing-map.mjs';

test('listing map helpers use real coordinates and skip missing pins', () => {
  assert.equal(hasListingCoords(45.5761, -122.1154), true);
  assert.equal(hasListingCoords(undefined, -122), false);
  assert.equal(hasListingCoords(45, null), false);
  assert.equal(hasListingCoords(0, 0), false);
  assert.equal(hasListingCoords(91, 10), false);
  assert.equal(googleMapsEmbedUrl(NaN, -122), null);
  const embed = googleMapsEmbedUrl(45.5761, -122.1154);
  assert.equal(embed, 'https://www.google.com/maps?q=45.5761,-122.1154&z=15&output=embed');
  assert.equal(
    listingMapLabel({ name: 'Multnomah Falls', stateCode: 'OR', city: { name: 'Cascade Locks' } }),
    'Map of Multnomah Falls in Cascade Locks, OR',
  );
});

test('every published waterfall page can show the existing location map from stored coordinates', () => {
  const pages = loadData().listings.filter(publishedListing);
  const withCoords = pages.filter((l) => hasListingCoords(l.lat, l.lng));
  const skipped = pages.filter((l) => !hasListingCoords(l.lat, l.lng));
  assert.equal(pages.length, 725);
  assert.equal(withCoords.length, 725);
  assert.equal(skipped.length, 0);
  assert.equal(pages.filter((l) => hasStayCoords(l.lat, l.lng)).length, 725);
});

test('listing pages keep one location map, Stay22 stays, and SEO tags stay put', () => {
  const listing = readFileSync('src/pages/[state]/[city]/[listing].astro', 'utf8');
  assert.match(listing, /<h1>\{l\.name\}<\/h1>/);
  assert.match(listing, /listingMapLabel\(l\)/);
  assert.match(listing, /aria-label=\{mapLabel\}/);
  assert.match(listing, /Get directions/);
  assert.match(listing, /hasListingCoords\(l\.lat, l\.lng\)/);
  assert.match(listing, /<StayNearby listing=\{l\} \/>/);
  assert.equal((listing.match(/class="map-frame minimap"/g) || []).length, 1);
  assert.equal(listing.includes('ListingMinimap'), false);
  assert.equal(listing.includes('Where to Stay Near'), false);
  assert.ok(listing.indexOf('Map and Directions') < listing.indexOf('<StayNearby listing={l} />'));
  const stay = readFileSync('src/components/StayNearby.astro', 'utf8');
  assert.match(stay, /Where to Stay Near \{l\.name\}/);
  assert.match(stay, /id="where-to-stay"/);
});
