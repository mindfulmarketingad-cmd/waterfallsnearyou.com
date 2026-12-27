// Visitor IP location from Vercel geolocation headers.
// Used only to personalize the homepage city line and nearby finder; nothing is stored.
// Works as an Edge fetch handler (Request) and as a Node function (IncomingMessage).

function decodeHeader(value) {
  if (value == null || value === '') return '';
  const raw = Array.isArray(value) ? value[0] : String(value);
  try {
    return decodeURIComponent(raw.replace(/\+/g, ' '));
  } catch {
    return raw;
  }
}

function headerGetter(request) {
  const headers = request?.headers;
  if (!headers) return () => '';
  if (typeof headers.get === 'function') return (name) => headers.get(name) || headers.get(name.toLowerCase()) || '';
  return (name) => {
    const key = Object.keys(headers).find((k) => k.toLowerCase() === name.toLowerCase());
    const value = key ? headers[key] : '';
    return Array.isArray(value) ? value[0] : value || '';
  };
}

export function geoFromRequest(request) {
  const get = headerGetter(request);
  const lat = parseFloat(get('x-vercel-ip-latitude'));
  const lng = parseFloat(get('x-vercel-ip-longitude'));
  const country = decodeHeader(get('x-vercel-ip-country'));
  const city = decodeHeader(get('x-vercel-ip-city'));
  const region = decodeHeader(get('x-vercel-ip-country-region'));
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return { error: 'unavailable' };
  return { lat, lng, city, region, country };
}

function jsonResponse(body) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export const config = { runtime: 'edge' };

export default function handler(request) {
  return jsonResponse(geoFromRequest(request));
}

export function GET(request) {
  return handler(request);
}
