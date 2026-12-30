import { loadIndex, norm, miles, imageOf, ipLocation, browserLocation, store } from './directory.js';

const RESULTS = 36;
const state = {
  index: null,
  point: null,
  label: '',
  q: '',
  minRating: 0,
  maxMiles: 0,
  topRated: false,
};

const els = {
  loading: document.getElementById('finder-loading'),
  status: document.getElementById('finder-status'),
  grid: document.getElementById('finder-grid'),
  empty: document.getElementById('finder-empty'),
  form: document.getElementById('finder-filters'),
  q: document.getElementById('finder-q'),
  rating: document.getElementById('finder-rating'),
  distance: document.getElementById('finder-distance'),
  top: document.getElementById('finder-top'),
  locate: document.getElementById('finder-locate'),
  toggle: document.getElementById('filter-toggle'),
  badge: document.getElementById('filter-count'),
  panel: document.getElementById('filter-panel'),
};

function fmtMiles(d) {
  return d < 10 ? `${d.toFixed(1)} mi` : `${Math.round(d)} mi`;
}

function activeFilterCount() {
  let n = 0;
  if (state.q.trim()) n++;
  if (state.minRating) n++;
  if (state.maxMiles) n++;
  if (state.topRated) n++;
  return n;
}

function syncToggle() {
  const n = activeFilterCount();
  if (els.badge) {
    els.badge.hidden = n === 0;
    els.badge.textContent = String(n);
  }
}

function setLoading(on, text) {
  if (els.loading) els.loading.hidden = !on;
  if (text && els.status) els.status.textContent = text;
}

function matchesQuery(row, q) {
  if (!q) return true;
  const hay = norm(`${row[0]} ${row[2]} ${row[3]} ${row[6]} ${row[10]}`);
  return q.split(/[\s,]+/).filter(Boolean).every((term) => hay.includes(term));
}

function rankedRows() {
  const q = norm(state.q).replace(/\bwaterfalls?\b|\bnear( me)?\b|\bin\b/g, ' ').trim();
  let rows = state.index.l.filter((row) => matchesQuery(row, q));
  if (state.minRating) rows = rows.filter((row) => row[8] >= state.minRating);
  if (state.topRated) rows = rows.filter((row) => row[8] >= 4.5);
  const scored = rows.map((row) => ({
    row,
    d: state.point ? miles(state.point, { lat: row[4], lng: row[5] }) : null,
  }));
  if (state.point && state.maxMiles) {
    return scored.filter((x) => x.d <= state.maxMiles).sort((a, b) => a.d - b.d).slice(0, RESULTS);
  }
  if (state.point) return scored.sort((a, b) => a.d - b.d).slice(0, RESULTS);
  return scored
    .sort((a, b) => b.row[8] - a.row[8] || b.row[9] - a.row[9] || a.row[0].localeCompare(b.row[0]))
    .slice(0, RESULTS);
}

function card({ row, d }) {
  const href = row[13] || row[1];
  const article = document.createElement('article');
  article.className = 'finder-card' + (row[8] >= 4.5 ? ' is-top' : '');

  const img = document.createElement('img');
  img.src = imageOf(row);
  img.alt = row[12] ? `Photo of a waterfall near ${row[0]}` : `${row[0]} near ${row[2]}, ${row[3]}`;
  img.width = 1200;
  img.height = 630;
  img.loading = 'lazy';
  img.decoding = 'async';
  img.addEventListener('error', () => { img.src = `/images/gen${row[1]}.webp`; }, { once: true });

  const body = document.createElement('div');
  body.className = 'finder-body';

  if (row[8] >= 4.5) {
    const badge = document.createElement('span');
    badge.className = 'finder-badge';
    badge.textContent = `${row[8].toFixed(1)} ★ Top rated`;
    body.append(badge);
  }

  const title = document.createElement('h2');
  const link = document.createElement('a');
  link.href = href;
  link.textContent = row[0];
  title.append(link);

  const meta = document.createElement('p');
  meta.className = 'finder-meta';
  const bits = [`${row[2]}, ${row[3]}`];
  if (d != null) bits.push(fmtMiles(d));
  if (row[8]) {
    const n = Number(row[9]) || 0;
    bits.push(`${row[8].toFixed(1)} (${n.toLocaleString('en-US')} ${n === 1 ? 'review' : 'reviews'})`);
  }
  meta.textContent = bits.join(' · ');

  const actions = document.createElement('div');
  actions.className = 'finder-actions';
  const detail = document.createElement('a');
  detail.className = 'btn btn-outline';
  detail.href = href;
  detail.textContent = row[14] === 1 ? 'Waterfall details' : 'See listing';
  const dir = document.createElement('a');
  dir.className = 'btn btn-green';
  dir.href = `https://www.google.com/maps/dir/?api=1&destination=${row[4]},${row[5]}`;
  dir.rel = 'nofollow noopener';
  dir.target = '_blank';
  dir.dataset.directions = '';
  dir.dataset.lat = String(row[4]);
  dir.dataset.lng = String(row[5]);
  dir.dataset.name = row[0];
  dir.textContent = 'Directions';
  actions.append(detail, dir);
  const lat = Number(row[4]);
  const lng = Number(row[5]);
  if (Number.isFinite(lat) && Number.isFinite(lng) && !(lat === 0 && lng === 0)) {
    const stays = document.createElement('a');
    stays.className = 'finder-stays';
    stays.href = `https://www.stay22.com/allez/roam?aid=mindfulmarketingagen&lat=${lat.toFixed(5)}&lng=${lng.toFixed(5)}&campaign=nearme_card`;
    stays.rel = 'sponsored nofollow noopener';
    stays.target = '_blank';
    stays.textContent = 'Stays nearby';
    actions.append(stays);
  }

  body.append(title, meta, actions);
  article.append(img, body);
  return article;
}

function render() {
  if (!state.index) return;
  const rows = rankedRows();
  els.grid.replaceChildren(...rows.map(card));
  els.empty.hidden = rows.length > 0;
  const where = state.label || (state.point ? 'your location' : 'the directory');
  if (!rows.length) {
    els.status.textContent = state.q
      ? `No waterfalls matched “${state.q}”. Try a city, state, or waterfall name.`
      : 'No waterfalls matched those filters.';
  } else if (state.point) {
    els.status.textContent = `${rows.length} closest waterfall${rows.length === 1 ? '' : 's'} near ${where}, sorted by distance.`;
  } else {
    els.status.textContent = `${rows.length} waterfall${rows.length === 1 ? '' : 's'} matching your search. Allow location or enter a city to sort by distance.`;
  }
  syncToggle();
}

function readForm() {
  state.q = els.q.value.slice(0, 80);
  state.minRating = Number(els.rating.value) || 0;
  state.maxMiles = Number(els.distance.value) || 0;
  state.topRated = els.top.checked;
}

function writeUrl() {
  const params = new URLSearchParams();
  if (state.point) {
    params.set('lat', state.point.lat.toFixed(4));
    params.set('lng', state.point.lng.toFixed(4));
  }
  if (state.label && state.label !== 'your location') params.set('near', state.label);
  if (state.q) params.set('q', state.q);
  const q = params.toString();
  history.replaceState(null, '', q ? `/nearme?${q}` : '/nearme');
}

async function locateBrowser() {
  setLoading(true, 'Finding your location…');
  try {
    const pos = await browserLocation();
    state.point = pos;
    state.label = 'your location';
    store.set('wny-loc', { lat: +pos.lat.toFixed(4), lng: +pos.lng.toFixed(4), t: Date.now() });
    writeUrl();
    render();
  } catch {
    els.status.textContent = 'Location access was not available. Search by city, state, or waterfall name.';
    els.q.focus();
  } finally {
    setLoading(false);
  }
}

function resolvePlace(raw) {
  const q = norm(raw).trim();
  if (!q || !state.index) return null;
  const city = state.index.c.find((c) => norm(`${c[0]} ${c[2]}`) === q || norm(c[0]) === q);
  if (city) {
    const listing = state.index.l.find((row) => row[2] === city[0] && row[3] === city[2]);
    if (listing) return { lat: listing[4], lng: listing[5], label: `${city[0]}, ${city[2]}` };
  }
  const st = state.index.s.find((s) => norm(s[0]) === q || norm(s[2]) === q);
  if (st) {
    const inState = state.index.l.filter((row) => row[3] === st[2]);
    if (inState.length) {
      const lat = inState.reduce((s, r) => s + r[4], 0) / inState.length;
      const lng = inState.reduce((s, r) => s + r[5], 0) / inState.length;
      return { lat, lng, label: st[0] };
    }
  }
  return null;
}

async function boot() {
  setLoading(true, 'Loading nearby waterfalls…');
  const params = new URLSearchParams(location.search);
  state.q = (params.get('q') || '').slice(0, 80);
  if (els.q) els.q.value = state.q;

  try {
    state.index = await loadIndex();
  } catch {
    setLoading(false);
    els.status.textContent = 'The waterfall index is temporarily unavailable. Browse waterfalls by state instead.';
    return;
  }

  const lat = parseFloat(params.get('lat'));
  const lng = parseFloat(params.get('lng'));
  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    state.point = { lat, lng };
    const city = params.get('city');
    const region = params.get('region');
    state.label = params.get('near') || (city ? `${city}${region ? `, ${region}` : ''}` : 'your location');
  } else {
    const saved = store.get('wny-loc');
    if (saved && Date.now() - saved.t < 7 * 864e5) {
      state.point = saved;
      state.label = 'your saved location';
    }
  }

  if (!state.point && state.q) {
    const place = resolvePlace(state.q);
    if (place) {
      state.point = place;
      state.label = place.label;
    }
  }

  if (!state.point) {
    const ip = await ipLocation();
    if (ip && (!ip.country || ip.country === 'US')) {
      state.point = ip;
      state.label = ip.city ? `${ip.city}${ip.region ? `, ${ip.region}` : ''} (approximate)` : 'your approximate location';
    }
  }

  setLoading(false);
  render();
}

els.form?.addEventListener('submit', (e) => {
  e.preventDefault();
  readForm();
  const place = resolvePlace(state.q);
  if (place && !new URLSearchParams(location.search).get('lat')) {
    state.point = place;
    state.label = place.label;
  }
  writeUrl();
  render();
});
els.q?.addEventListener('input', () => { readForm(); render(); });
els.rating?.addEventListener('change', () => { readForm(); render(); });
els.distance?.addEventListener('change', () => { readForm(); render(); });
els.top?.addEventListener('change', () => { readForm(); render(); });
els.locate?.addEventListener('click', locateBrowser);
els.toggle?.addEventListener('click', () => {
  const hidden = els.panel.hasAttribute('hidden');
  if (hidden) els.panel.removeAttribute('hidden');
  else els.panel.setAttribute('hidden', '');
  els.toggle.setAttribute('aria-expanded', hidden ? 'true' : 'false');
  els.toggle.querySelector('.filter-toggle-label').textContent = hidden ? 'Hide filters' : 'Show filters';
});

boot();
