import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import {
  appleDirectionsUrl,
  appleHrefFromDataset,
  googleDirectionsUrl,
  isAppleMobile,
  isMobileDevice,
  listingAddress,
} from '../src/lib/directions.mjs';

const falls = {
  name: 'Multnomah Falls',
  lat: 45.5761,
  lng: -122.1154,
  os: { fullAddress: 'Columbia River Hwy, Bridal Veil, OR 97010' },
};

test('directions URLs use real coordinates, then a real address', () => {
  assert.equal(
    googleDirectionsUrl(falls),
    'https://www.google.com/maps/dir/?api=1&destination=45.5761,-122.1154',
  );
  assert.equal(
    appleDirectionsUrl(falls),
    'https://maps.apple.com/?daddr=45.5761,-122.1154&q=Multnomah%20Falls',
  );
  assert.equal(listingAddress(falls), 'Columbia River Hwy, Bridal Veil, OR 97010');
  assert.equal(
    googleDirectionsUrl({ os: { fullAddress: 'Columbia River Hwy, Bridal Veil, OR 97010' } }),
    'https://www.google.com/maps/dir/?api=1&destination=Columbia%20River%20Hwy%2C%20Bridal%20Veil%2C%20OR%2097010',
  );
  assert.equal(
    appleHrefFromDataset({ address: 'Columbia River Hwy, Bridal Veil, OR 97010', name: 'Multnomah Falls' }),
    'https://maps.apple.com/?daddr=Columbia%20River%20Hwy%2C%20Bridal%20Veil%2C%20OR%2097010&q=Multnomah%20Falls',
  );
  assert.equal(googleDirectionsUrl({ lat: 0, lng: 0 }), '');
  assert.equal(listingAddress({ os: { fullAddress: 'Oregon' } }), '');
});

test('iPhone, iPad, and iPadOS MacIntel with touch count as Apple mobile', () => {
  assert.equal(isAppleMobile({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', platform: 'iPhone', maxTouchPoints: 5 }), true);
  assert.equal(isAppleMobile({ userAgent: 'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)', platform: 'iPad', maxTouchPoints: 5 }), true);
  assert.equal(isAppleMobile({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', platform: 'MacIntel', maxTouchPoints: 5 }), true);
  assert.equal(isAppleMobile({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', platform: 'MacIntel', maxTouchPoints: 0 }), false);
  assert.equal(isAppleMobile({ userAgent: 'Mozilla/5.0 (Linux; Android 14)', platform: 'Linux armv8l', maxTouchPoints: 5 }), false);
  assert.equal(isMobileDevice({ userAgent: 'Mozilla/5.0 (Linux; Android 14)', platform: 'Linux armv8l', maxTouchPoints: 5 }), true);
  assert.equal(isMobileDevice({ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', platform: 'Win32', maxTouchPoints: 0 }), false);
});

test('directions links keep a Google Maps href and the shared rewrite script', () => {
  const listing = readFileSync('src/pages/[state]/[city]/[listing].astro', 'utf8');
  const link = readFileSync('src/components/DirectionsLink.astro', 'utf8');
  const script = readFileSync('src/scripts/directions.js', 'utf8');
  const helpers = readFileSync('src/lib/directions.mjs', 'utf8');
  const base = readFileSync('src/layouts/Base.astro', 'utf8');
  const nearme = readFileSync('src/scripts/nearme.js', 'utf8');
  assert.match(listing, /<DirectionsLink listing=\{l\} class="btn btn-green">/);
  assert.equal((listing.match(/<DirectionsLink /g) || []).length, 2);
  assert.match(listing, /appleMapsUrl\(l\)/);
  assert.match(link, /href=\{href\}/);
  assert.match(link, /data-directions/);
  assert.match(link, /data-lat=/);
  assert.match(link, /data-lng=/);
  assert.match(link, /data-address=/);
  assert.match(link, /target="_blank"/);
  assert.match(helpers, /MacIntel/);
  assert.match(helpers, /maxTouchPoints/);
  assert.match(script, /maps\.apple\.com/);
  assert.match(script, /isAppleMobile/);
  assert.match(base, /import '\.\.\/scripts\/directions\.js'/);
  assert.equal(base.includes('async src="/scripts/directions'), false);
  assert.match(nearme, /dataset\.directions/);
  assert.match(nearme, /google\.com\/maps\/dir/);
  for (const file of [
    'src/components/Listicle.astro',
    'src/components/PostCard.astro',
    'src/components/StateCard.astro',
    'src/components/WaterfallGuide.astro',
  ]) {
    assert.match(readFileSync(file, 'utf8'), /<DirectionsLink /);
  }
});
