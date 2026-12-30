# Blog routine log

## Site changes (not blog posts)

2026-11-02 | site | AdSense thin-content pass (commit in this file's history):
- (a) DONE: Thin pages set to `noindex, follow` and removed from sitemap.xml, /sitemap and the /blog hub. Rule lives in `src/lib/indexing.mjs`: index only static pages (not /search), hand-written posts in src/content/blog, the 2 national lists (smallest, roadside), /find, /map, state hubs, town hubs with 3+ indexable waterfalls, and waterfall pages with 25+ Google reviews or 200+ chars of USGS description/history. Noindexed: data-generated "[Waterfall] Guide Before Visiting" posts, state/capital best-of lists, /find/* and /map/* sub-pages, thin towns and waterfalls. Result: 854 indexed, 6,350 noindexed.
- (b) DONE: Canonical domain is now https://www.waterfallsnearyou.com (SITE.url and astro.config site), so canonicals, sitemap and robots.txt match the Vercel www redirect.
- (c) DONE: Google Maps (lh3.googleusercontent.com) photos are no longer hotlinked anywhere; `loadData()` strips photo URLs and pages fall back to the site's generated images.
- (d) DONE: Privacy policy names the DoubleClick cookie and links adssettings.google.com and aboutads.info; Contact shows contact@waterfallsnearyou.com.
- TODO: About page has no named owner/editor (only "WaterfallsNearYou Editorial Team"); add a real name/bio when the owner provides one.
- TODO: Grow hand-written posts; new posts in src/content/blog are indexed automatically. Thin pages can be re-indexed by enriching their data and adjusting thresholds in src/lib/indexing.mjs.

## Daily routine progress (counters)

- Trip facts (data/trip-facts.json, shown as "Plan Your Visit" on waterfall pages): 127 waterfalls covered. Newly covered 2026-11-11: Shenandoah NP (Dark Hollow, Rose River, Upper and Lower Whiteoak, South River, Overall Run, Doyles River), Cunningham (MD), RMNP (Alberta, Ouzel, Copeland, Chasm, Adams, Cascade/North Inlet), Boulder Falls (closed indefinitely), Elk Falls (Staunton SP), Doughnut (UT), DeSoto (GA), Benton (TN), Koosah (OR), Isaqueena (SC), Twin Falls (ID). Skipped Nooksack and Eagle Falls WA (no official source page found). Next uncovered by reviews: Falling Creek FL, Horseshoe Falls MI, Daves Falls WI, Bridal Veil OR, Scott Falls MI, Drift Creek OR, Moulton WA, Dead River MI, Spokane Falls, Rainbow Falls NC, Opaekaa HI, Bridal Veil CO, Shequaga, Bingham, Awosting, Nugget, Sturtevant, Wahclella; plus Pittsburgh picks (Blackwater, Hells Hollow, Ohiopyle, Quakertown, Muddy Creek) and DC picks (Niagara Falls WV, Gilpins, The Cascade MD). Indexing rule now also indexes any waterfall with a sourced trip-facts entry.
- City hubs (/waterfalls-near/[city], intros in data/city-hubs.json): 12 of 50 published (New York City, Los Angeles, Philadelphia, Seattle, Portland, Atlanta, Charlotte, Fresno, Nashville, Boston, Washington DC, Denver). Chicago, Houston, Phoenix, Dallas, Fort Worth, El Paso, Memphis, Milwaukee, Miami, Omaha, Mesa, Virginia Beach, Tampa have 0 indexed falls within 100 mi, so skip them for now. Next with enough picks: Pittsburgh (14), Sacramento (11), Minneapolis (10), San Jose (9), San Francisco (8).
- Filter pages (dog-friendly, swimmable, accessible...): not started; wait until trip facts cover enough falls per state.
- Friday data studies done: (1) waterfall density by state (per 1,000 sq mi and per resident) — 2026-11-06. Next: (2) waterfall deserts (biggest US cities farthest from any waterfall).

## Site changes (dated)

2026-11-03 | site | Trip facts system (src/lib/tripfacts.mjs) with Plan Your Visit section, dog/swim/fee FAQs and correct isAccessibleForFree schema; /waterfalls-near hub + NYC and LA pages (indexed, in sitemap, linked from home); post linked from best-time-to-visit-waterfalls.

2026-11-04 | site | Trip facts for 20 more falls (40 total); Waterfalls Near Philadelphia and Seattle hubs; fixed Latourell pass info in the Columbia Gorge post (Oregon State Parks permit since Mar 30, 2026) and linked it to the new fees post.

2026-11-05 | site | Trip facts for 23 more falls (63 total); Waterfalls Near Portland and Atlanta hubs; Ithaca Finger Lakes road-trip post; linked Portland hub from Columbia Gorge post and Ithaca post from fees guide.

2026-11-05 | site | Waterfall cards no longer hotlink Google Maps photos. Those `lh3.googleusercontent.com` URLs return HTTP 403, so every card was falling through `onerror` to `public/images/gen/`. Cards, hubs, find results and blog featured images now use committed Pexels/Unsplash WebPs in `public/images/lifestyle/` (`data/lifestyle-photos.json`, `src/lib/lifestyle.mjs`). Refresh with `npm run photos:lifestyle`. Do not point card `src` back at Google photo URLs.

2026-11-06 | site | Trip facts for 23 more falls (86 total); Waterfalls Near Charlotte and Fresno hubs; Friday data study on waterfall density by state; linked density study from states-with-the-most-waterfalls.
2026-11-10 | site | Trip facts for 19 more falls (105 total); Waterfalls Near Nashville and Boston hubs; Blue Ridge Parkway waterfalls guide; linked it from the fees guide. (Mon 2026-11-09 run failed, nothing committed.)
2026-11-11 | site | Trip facts for 22 more falls (127 total); Waterfalls Near Washington DC and Denver hubs; Shenandoah National Park waterfalls guide, linked from the Blue Ridge Parkway post; indexing rule counts sourced trip facts as real content.

## Posts
date | slug | primary keyword | GSC basis
2026-11-03 | columbia-river-gorge-waterfalls-road-trip | columbia river gorge waterfalls | no GSC data (content-gap list: waterfall road trips)
2026-11-04 | waterfall-fees-permits-parking-passes | waterfall fees and parking passes | no GSC data (content-gap list: free vs. paid/permit falls; built from data/trip-facts.json)
2026-11-05 | ithaca-finger-lakes-waterfalls-road-trip | ithaca finger lakes waterfalls | no GSC data (content-gap list: waterfall road trips / Ithaca)
2026-11-06 | waterfall-density-by-state | waterfall density by state | Friday data study #1 (per 1,000 sq mi and per resident)
2026-11-10 | blue-ridge-parkway-waterfalls | blue ridge parkway waterfalls | no GSC data (content-gap list: waterfall road trips; NPS/USFS sources)
2026-11-11 | shenandoah-national-park-waterfalls | shenandoah national park waterfalls | no GSC data (content-gap list: national park guides; NPS sources)
2026-12-30 | best-waterproof-hiking-shoes-for-waterfall-hikes | best waterproof hiking shoes for waterfall hikes | no GSC gear queries; affiliate gap vs packing list
2026-12-30 | best-water-shoes-for-waterfall-hikes | best water shoes for waterfall hikes | no GSC gear queries; affiliate gap vs swimming and packing posts
2026-12-30 | where-to-stay-near-waterfalls | where to stay near waterfalls | GSC "how to stay waterfall" 3 impressions, pos 9.3; Stay22 lodging intent
