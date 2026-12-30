// Directions URLs and the device checks that send a tap to the phone's maps app.
// Default links stay on Google Maps so no-JS browsers and crawlers still get a working href.
import { hasListingCoords } from './listing-map.mjs';

export function listingAddress(l) {
  const a = String(l?.os?.fullAddress || '').trim();
  return a.includes(',') ? a : '';
}

export function googleDirectionsUrl(l) {
  if (hasListingCoords(l?.lat, l?.lng)) {
    return `https://www.google.com/maps/dir/?api=1&destination=${Number(l.lat)},${Number(l.lng)}`;
  }
  const address = listingAddress(l);
  if (address) return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;
  return '';
}

export function appleDirectionsUrl(l) {
  const name = l?.name ? `&q=${encodeURIComponent(l.name)}` : '';
  if (hasListingCoords(l?.lat, l?.lng)) {
    return `https://maps.apple.com/?daddr=${Number(l.lat)},${Number(l.lng)}${name}`;
  }
  const address = listingAddress(l);
  if (address) return `https://maps.apple.com/?daddr=${encodeURIComponent(address)}${name}`;
  return '';
}

export function appleHrefFromDataset({ lat, lng, address, name } = {}) {
  const q = name ? `&q=${encodeURIComponent(name)}` : '';
  if (hasListingCoords(lat, lng)) return `https://maps.apple.com/?daddr=${Number(lat)},${Number(lng)}${q}`;
  const addr = String(address || '').trim();
  if (addr) return `https://maps.apple.com/?daddr=${encodeURIComponent(addr)}${q}`;
  return '';
}

// iPhone, iPad, iPod, and iPadOS Safari reporting as a Mac with a touch screen.
export function isAppleMobile(nav) {
  const ua = String(nav?.userAgent || '');
  if (/iP(hone|ad|od)/i.test(ua)) return true;
  return nav?.platform === 'MacIntel' && Number(nav?.maxTouchPoints) > 1;
}

export function isMobileDevice(nav) {
  if (isAppleMobile(nav)) return true;
  if (nav?.userAgentData?.mobile) return true;
  return /Android|Mobile|IEMobile|Opera Mini|webOS|BlackBerry/i.test(String(nav?.userAgent || ''));
}
