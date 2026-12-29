import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { loadData } from '../src/lib/core.mjs';
import { publishedListing } from '../src/lib/publish.mjs';
import {
  STAY22_AID,
  STAY22_CAMPAIGN,
  hasStayCoords,
  stay22AllezUrl,
  stay22EmbedUrl,
  stayIntro,
} from '../src/lib/stay22.mjs';

test('Stay22 URLs use the affiliate id, coordinates and surface campaign', () => {
  const embed = stay22EmbedUrl({
    lat: 45.5762,
    lng: -122.1158,
    campaign: STAY22_CAMPAIGN.waterfallPage,
    address: 'Cascade Locks, Oregon',
    name: 'Multnomah Falls',
  });
  const allez = stay22AllezUrl({ lat: 45.5762, lng: -122.1158, campaign: STAY22_CAMPAIGN.waterfallPage });
  assert.match(embed, /^https:\/\/www\.stay22\.com\/embed\/gm\?/);
  assert.match(allez, /^https:\/\/www\.stay22\.com\/allez\/roam\?/);
  const embedQ = new URL(embed).searchParams;
  const allezQ = new URL(allez).searchParams;
  assert.equal(embedQ.get('aid'), STAY22_AID);
  assert.equal(embedQ.get('campaign'), 'waterfall_page');
  assert.equal(embedQ.get('address'), 'Cascade Locks, Oregon');
  assert.equal(embedQ.get('lat'), null);
  assert.equal(embedQ.get('checkin'), null);
  assert.equal(embedQ.get('checkout'), null);
  assert.equal(embedQ.get('zoom'), '11');
  assert.equal(embedQ.get('maincolor'), '3f6f5a');
  assert.equal(embedQ.get('fitmaptopoi'), 'true');
  assert.deepEqual(JSON.parse(embedQ.get('poi')), [{ lat: 45.5762, lng: -122.1158, name: 'Multnomah Falls' }]);
  assert.equal(allezQ.get('aid'), STAY22_AID);
  assert.equal(allezQ.get('lat'), '45.57620');
  assert.equal(allezQ.get('lng'), '-122.11580');
  assert.equal(allezQ.get('campaign'), 'waterfall_page');
  assert.equal(allezQ.get('checkin'), null);
  assert.equal(allezQ.get('checkout'), null);
});

test('Stay22 helpers skip missing or invalid coordinates', () => {
  assert.equal(hasStayCoords(undefined, -122), false);
  assert.equal(hasStayCoords(45, null), false);
  assert.equal(hasStayCoords(0, 0), false);
  assert.equal(hasStayCoords(91, 10), false);
  assert.equal(stay22EmbedUrl({ lat: NaN, lng: -122 }), null);
  assert.equal(stay22AllezUrl({ lat: 45, lng: Infinity }), null);
});

test('stay copy uses the listing town already on the page', () => {
  const text = stayIntro({
    name: 'Multnomah Falls',
    stateCode: 'OR',
    city: { name: 'Corbett' },
    cityMiles: 3.2,
    cityDirection: 'east',
  });
  assert.match(text, /Corbett, OR/);
  assert.match(text, /3\.2 miles west of the falls/);
  assert.match(text, /trailhead/);
});

test('published waterfall pages can receive a Stay22 section from real coordinates', () => {
  const pages = loadData().listings.filter(publishedListing);
  const withCoords = pages.filter((l) => hasStayCoords(l.lat, l.lng));
  const skipped = pages.filter((l) => !hasStayCoords(l.lat, l.lng));
  assert.ok(pages.length > 100);
  assert.equal(withCoords.length + skipped.length, pages.length);
  assert.ok(withCoords.length > 0);
});

test('Stay22 is wired into listing pages, nearme cards and state hubs without SEO changes', () => {
  const listing = readFileSync('src/pages/[state]/[city]/[listing].astro', 'utf8');
  const stay = readFileSync('src/components/StayNearby.astro', 'utf8');
  const nearme = readFileSync('src/scripts/nearme.js', 'utf8');
  const stateCard = readFileSync('src/components/StateCard.astro', 'utf8');
  const listingH1 = listing.match(/<h1>\{l\.name\}<\/h1>/);
  assert.ok(listingH1);
  assert.match(listing, /<StayNearby listing=\{l\} \/>/);
  assert.ok(listing.indexOf('Map and Directions') < listing.indexOf('<StayNearby listing={l} />'));
  assert.match(stay, /Where to Stay Near \{l\.name\}/);
  assert.match(stay, /See stays near \{l\.name\}/);
  assert.match(stay, /rel="sponsored nofollow noopener"/);
  assert.match(stay, /loading="lazy"/);
  assert.match(stay, /data-stay-src/);
  assert.match(stay, /id="where-to-stay"/);
  assert.match(stay, /scroll-margin-top/);
  assert.match(stay, /location\.hash === '#where-to-stay'/);
  assert.match(nearme, /Stays nearby/);
  assert.match(nearme, /campaign=nearme_card/);
  assert.match(nearme, /sponsored nofollow noopener/);
  assert.match(stateCard, /Places to stay near \{l\.name\}/);
  assert.match(stateCard, /#where-to-stay/);
  assert.equal(stateCard.includes('stay22.com'), false);
  assert.equal(stateCard.includes('sponsored'), false);
  const vercel = readFileSync('vercel.json', 'utf8');
  assert.match(vercel, /stay22\.com/);
  const disclaimer = readFileSync('src/pages/disclaimer.astro', 'utf8');
  assert.match(disclaimer, /Stay22/);
});
