// Homepage "Top 10 Waterfalls by State" lists. Every row is a real listing from
// the directory. Published waterfall pages are preferred so each name can link
// to its existing detail URL. States with fewer than 10 published pages show
// every published fall we have and do not invent extras.
import { loadData } from './core.mjs';
import { publishedListing, listingHref } from './publish.mjs';
import { isPrivate } from './bestof.mjs';
import { compareWeighted, weightedRating } from './rank.mjs';

let cache = null;

export function topWaterfallsByState() {
  if (cache) return cache;
  const { states } = loadData();
  cache = states.map((state) => {
    const published = state.listings.filter((l) => publishedListing(l) && !isPrivate(l));
    const ranked = [...published].sort(compareWeighted).slice(0, 10);
    return {
      name: state.name,
      code: state.code,
      slug: state.slug,
      url: state.url,
      letter: state.name[0].toUpperCase(),
      total: state.listings.length,
      items: ranked.map((l, i) => ({
        rank: i + 1,
        name: l.name,
        href: listingHref(l),
        city: l.city.name,
        stateCode: l.stateCode,
        rating: l.os?.rating || 0,
        reviews: l.os?.reviews || 0,
        weighted: weightedRating(l.os?.rating, l.os?.reviews),
        published: true,
      })),
    };
  });
  return cache;
}
