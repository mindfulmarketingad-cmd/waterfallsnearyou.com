// Location map helpers for individual waterfall pages. Coordinates must already
// exist on the listing; callers skip the map rather than guessing a pin.
export function hasListingCoords(lat, lng) {
  if (lat == null || lng == null || lat === '' || lng === '') return false;
  const la = Number(lat);
  const ln = Number(lng);
  if (!Number.isFinite(la) || !Number.isFinite(ln)) return false;
  if (Math.abs(la) > 90 || Math.abs(ln) > 180) return false;
  if (la === 0 && ln === 0) return false;
  return true;
}

export function listingMapLabel(l) {
  const city = l?.city?.name;
  const state = l?.stateCode;
  if (city && state) return `Map of ${l.name} in ${city}, ${state}`;
  if (state) return `Map of ${l.name} in ${state}`;
  return `Map of ${l.name}`;
}

export function googleMapsEmbedUrl(lat, lng) {
  if (!hasListingCoords(lat, lng)) return null;
  return `https://www.google.com/maps?q=${Number(lat)},${Number(lng)}&z=15&output=embed`;
}
