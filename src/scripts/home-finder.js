import { loadIndex, nearestPages, ipLocation, browserLocation, store } from './directory.js';

const findBtn = document.getElementById('find-waterfalls');
const luckyBtn = document.getElementById('feeling-lucky');
const geoSlot = document.getElementById('geo-slot');
const geoLine = document.getElementById('geo-line');
const status = document.getElementById('hero-status');

function setStatus(text) {
  if (status) status.textContent = text || '';
}

function nearUrl(point, extra = {}) {
  const params = new URLSearchParams();
  if (point && Number.isFinite(point.lat) && Number.isFinite(point.lng)) {
    params.set('lat', point.lat.toFixed(4));
    params.set('lng', point.lng.toFixed(4));
  }
  for (const [k, v] of Object.entries(extra)) if (v) params.set(k, v);
  const q = params.toString();
  return q ? `/nearme?${q}` : '/nearme';
}

async function goFind() {
  findBtn?.setAttribute('disabled', 'true');
  setStatus('Finding your location…');
  try {
    const pos = await browserLocation();
    store.set('wny-loc', { lat: +pos.lat.toFixed(4), lng: +pos.lng.toFixed(4), t: Date.now() });
    location.href = nearUrl(pos);
  } catch {
    setStatus('Location was not available. Search by city or waterfall name on the next page.');
    location.href = '/nearme';
  }
}

function standoutPool(index, point) {
  const published = index.l.filter((row) => row[14] === 1 && row[8] >= 4.5 && row[9] >= 25);
  const pool = published.length ? published : index.l.filter((row) => row[14] === 1);
  if (!point) return pool.slice().sort((a, b) => b[9] - a[9] || b[8] - a[8]).slice(0, 24);
  return nearestPages({ l: pool }, point, 12).map((x) => x.row);
}

async function goLucky() {
  luckyBtn?.setAttribute('disabled', 'true');
  setStatus('Picking a standout waterfall…');
  try {
    const index = await loadIndex();
    let point = store.get('wny-loc');
    if (!(point && Date.now() - point.t < 7 * 864e5)) {
      const ip = await ipLocation();
      if (ip && (!ip.country || ip.country === 'US')) point = ip;
    }
    const pool = standoutPool(index, point);
    const pick = pool[Math.floor(Math.random() * pool.length)] || index.l.find((row) => row[14] === 1);
    if (pick) location.href = pick[13] || pick[1];
    else location.href = '/states';
  } catch {
    location.href = '/states';
  }
}

findBtn?.addEventListener('click', goFind);
luckyBtn?.addEventListener('click', goLucky);

(async () => {
  const ip = await ipLocation();
  if (!ip || (ip.country && ip.country !== 'US') || !ip.city) return;
  const place = ip.region ? `${ip.city}, ${ip.region}` : ip.city;
  const href = nearUrl(ip, { city: ip.city, region: ip.region || '' });
  if (!geoLine || !geoSlot) return;
  geoLine.replaceChildren();
  geoLine.append(
    document.createTextNode(`Looking for waterfalls in ${place}? `),
  );
  const a = document.createElement('a');
  a.href = href;
  a.textContent = `See waterfalls near ${ip.city} →`;
  geoLine.append(a);
  geoLine.hidden = false;
})();
