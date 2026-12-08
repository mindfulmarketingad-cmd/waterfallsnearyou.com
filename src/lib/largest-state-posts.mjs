// "Largest Waterfalls in [State] 2026": one post per state, linked from the
// largest-waterfalls-by-state hub. Content lives in src/data/largest-by-state-2026.json.
// Heights come from the World Waterfall Database's per-state tallest lists, or from an agency
// page (NPS, USFS, state parks) or the USGS gazetteer where noted on the fall.
import data from '../data/largest-by-state-2026.json' with { type: 'json' };
import { stateHero } from './state-heroes.mjs';
import { featuredPhoto } from './photos.mjs';

export const LSP_PUBLISHED = new Date('2026-12-07T12:00:00Z');
export const HUB_URL = '/blog/largest-waterfalls-in-the-us-by-state';

const NEIGHBORS = {
  alabama: ['tennessee', 'georgia', 'florida', 'mississippi'],
  alaska: ['washington', 'oregon', 'montana'],
  arizona: ['utah', 'nevada', 'new-mexico', 'california'],
  arkansas: ['missouri', 'oklahoma', 'texas', 'tennessee'],
  california: ['oregon', 'nevada', 'arizona'],
  colorado: ['wyoming', 'utah', 'new-mexico', 'kansas'],
  connecticut: ['new-york', 'massachusetts', 'rhode-island'],
  delaware: ['maryland', 'pennsylvania', 'new-jersey'],
  florida: ['georgia', 'alabama'],
  georgia: ['tennessee', 'north-carolina', 'south-carolina', 'alabama'],
  hawaii: ['california', 'alaska', 'washington'],
  idaho: ['montana', 'wyoming', 'washington', 'oregon'],
  illinois: ['wisconsin', 'indiana', 'missouri', 'iowa'],
  indiana: ['michigan', 'ohio', 'illinois', 'kentucky'],
  iowa: ['minnesota', 'wisconsin', 'illinois', 'missouri'],
  kansas: ['nebraska', 'oklahoma', 'missouri', 'colorado'],
  kentucky: ['tennessee', 'ohio', 'indiana', 'west-virginia'],
  louisiana: ['texas', 'arkansas', 'mississippi'],
  maine: ['new-hampshire', 'vermont', 'massachusetts'],
  maryland: ['pennsylvania', 'virginia', 'west-virginia', 'delaware'],
  massachusetts: ['new-hampshire', 'vermont', 'connecticut', 'new-york'],
  michigan: ['wisconsin', 'ohio', 'indiana'],
  minnesota: ['wisconsin', 'iowa', 'north-dakota', 'south-dakota'],
  mississippi: ['tennessee', 'alabama', 'louisiana', 'arkansas'],
  missouri: ['arkansas', 'kansas', 'illinois', 'iowa'],
  montana: ['idaho', 'wyoming', 'north-dakota', 'south-dakota'],
  nebraska: ['south-dakota', 'kansas', 'wyoming', 'iowa'],
  nevada: ['california', 'utah', 'arizona', 'oregon'],
  'new-hampshire': ['maine', 'vermont', 'massachusetts'],
  'new-jersey': ['new-york', 'pennsylvania', 'delaware'],
  'new-mexico': ['colorado', 'arizona', 'texas', 'utah'],
  'new-york': ['pennsylvania', 'vermont', 'massachusetts', 'new-jersey'],
  'north-carolina': ['virginia', 'tennessee', 'south-carolina', 'georgia'],
  'north-dakota': ['south-dakota', 'minnesota', 'montana'],
  ohio: ['michigan', 'indiana', 'kentucky', 'pennsylvania'],
  oklahoma: ['texas', 'kansas', 'arkansas', 'missouri'],
  oregon: ['washington', 'california', 'idaho', 'nevada'],
  pennsylvania: ['new-york', 'ohio', 'maryland', 'west-virginia'],
  'rhode-island': ['connecticut', 'massachusetts'],
  'south-carolina': ['north-carolina', 'georgia'],
  'south-dakota': ['north-dakota', 'nebraska', 'minnesota', 'wyoming'],
  tennessee: ['kentucky', 'north-carolina', 'georgia', 'alabama'],
  texas: ['oklahoma', 'new-mexico', 'louisiana', 'arkansas'],
  utah: ['colorado', 'arizona', 'nevada', 'wyoming'],
  vermont: ['new-hampshire', 'new-york', 'massachusetts'],
  virginia: ['west-virginia', 'north-carolina', 'maryland', 'kentucky'],
  washington: ['oregon', 'idaho', 'montana'],
  'west-virginia': ['virginia', 'ohio', 'pennsylvania', 'kentucky'],
  wisconsin: ['minnesota', 'michigan', 'iowa', 'illinois'],
  wyoming: ['montana', 'colorado', 'idaho', 'utah'],
};

export const statePostUrl = (slug) => `/blog/largest-waterfalls-in-${slug}`;

let cache = null;
export function getLargestStatePosts() {
  if (cache) return cache;
  const bySlug = new Map(data.map((s) => [s.slug, s]));
  cache = data.map((s) => {
    const hero = stateHero(s.slug);
    const photo = hero
      ? { src: hero.src, srcset: hero.srcset, sizes: hero.sizes, alt: hero.alt, credit: hero.credit, license: hero.license, licenseUrl: hero.licenseUrl, sourceUrl: hero.sourceUrl, width: hero.width, height: hero.height }
      : (() => { const p = featuredPhoto(statePostUrl(s.slug)); return { src: p.src, alt: p.alt }; })();
    const title = `Largest Waterfalls in ${s.name} 2026`;
    const top = s.falls[0];
    const n = s.falls.length;
    const description = top
      ? `${title}: ${top.name} (${top.approx ? 'about ' : ''}${top.feet.toLocaleString('en-US')} ft) leads ${n > 1 ? `a list of ${n} of ` : ''}${s.name}’s tallest waterfalls, with heights, locations, sources and visiting tips.`
      : `${title}: why Delaware has no waterfall of real size, what the World Waterfall Database lists there, and where to find waterfalls nearby.`;
    const words = [...s.intro, ...s.falls.map((f) => f.desc), s.tips, ...s.extra].join(' ').replace(/<[^>]+>/g, '').split(/\s+/).length + 150;
    return {
      ...s,
      title,
      url: statePostUrl(s.slug),
      description: description.length > 160 ? description.slice(0, 157).replace(/\s+\S*$/, '') + '…' : description,
      photo,
      date: LSP_PUBLISHED,
      minutes: Math.max(3, Math.round(words / 230)),
      neighbors: (NEIGHBORS[s.slug] || []).slice(0, 3).map((n2) => ({ slug: n2, name: bySlug.get(n2).name, url: statePostUrl(n2) })),
      stateUrl: s.slug === 'delaware' ? null : `/states/${s.slug}`,
    };
  });
  return cache;
}
export const largestStatePostPaths = () => getLargestStatePosts().map((p) => p.url);
