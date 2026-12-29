// Stay22 lodging maps and Allez links. Coordinates must already exist on the listing;
// callers skip the embed when lat/lng are missing rather than guessing a location.
import { fmtMiles } from './format.mjs';

export const STAY22_AID = 'mindfulmarketingagen';
export const STAY22_MAINCOLOR = '3f6f5a';
// Zoom 11 keeps roughly 10–20 miles of country in a typical listing-column iframe.
export const STAY22_ZOOM = 11;
export const STAY22_EMBED_HEIGHT = 420;
const OPP = { north: 'south', south: 'north', east: 'west', west: 'east', northeast: 'southwest', southwest: 'northeast', northwest: 'southeast', southeast: 'northwest' };

// Stay22 splits campaign IDs on hyphens, so surface names use underscores.
export const STAY22_CAMPAIGN = {
  waterfallPage: 'waterfall_page',
  nearmeCard: 'nearme_card',
  stateHub: 'state_hub',
};

export function hasStayCoords(lat, lng) {
  if (lat == null || lng == null || lat === '' || lng === '') return false;
  const la = Number(lat);
  const ln = Number(lng);
  if (!Number.isFinite(la) || !Number.isFinite(ln)) return false;
  if (Math.abs(la) > 90 || Math.abs(ln) > 180) return false;
  if (la === 0 && ln === 0) return false;
  return true;
}

function stayParams({ lat, lng, campaign }) {
  return new URLSearchParams({
    aid: STAY22_AID,
    lat: Number(lat).toFixed(5),
    lng: Number(lng).toFixed(5),
    campaign,
  });
}

export function stayAddress(l) {
  if (!l?.city?.name || !l?.state) return null;
  return `${l.city.name}, ${l.state}`;
}

// Stay22 often 404s a wilderness pin when lat/lng are the only location.
// The nearest town is the resolvable address; the waterfall stays on the map as a POI.
export function stay22EmbedUrl({ lat, lng, campaign = STAY22_CAMPAIGN.waterfallPage, address, name } = {}) {
  if (!hasStayCoords(lat, lng)) return null;
  const params = new URLSearchParams({
    aid: STAY22_AID,
    campaign,
    zoom: String(STAY22_ZOOM),
    maincolor: STAY22_MAINCOLOR,
  });
  if (address) params.set('address', address);
  else {
    params.set('lat', Number(lat).toFixed(5));
    params.set('lng', Number(lng).toFixed(5));
    params.set('freezeviewport', 'true');
  }
  params.set('poi', JSON.stringify([{ lat: Number(Number(lat).toFixed(5)), lng: Number(Number(lng).toFixed(5)), name: name || 'Waterfall' }]));
  params.set('fitmaptopoi', 'true');
  return `https://www.stay22.com/embed/gm?${params}`;
}

export function stay22AllezUrl({ lat, lng, campaign = STAY22_CAMPAIGN.waterfallPage } = {}) {
  if (!hasStayCoords(lat, lng)) return null;
  return `https://www.stay22.com/allez/roam?${stayParams({ lat, lng, campaign })}`;
}

export function stayIntro(l) {
  const town = `${l.city.name}, ${l.stateCode}`;
  const miles = fmtMiles(l.cityMiles).replace(' mi', ' miles');
  const fromTown = OPP[l.cityDirection] || l.cityDirection;
  const townLine = l.cityMiles < 0.5
    ? `${l.name} is in ${town}, the closest town with 1,000 or more residents.`
    : `The closest town with 1,000 or more residents is ${town}, about ${miles}${fromTown ? ` ${fromTown}` : ''} of the falls.`;
  return `${townLine} If you are staying overnight, book close to the trailhead so you can start early, before parking fills.`;
}
