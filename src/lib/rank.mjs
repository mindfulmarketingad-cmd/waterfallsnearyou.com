// Review-weighted rating used on the homepage Top 10 lists and the nearby finder.
// Pulls a thin rating toward 4.2 until the listing has enough reviews, so a 5.0
// with one review does not outrank a well-reviewed 4.8.
export const RATING_PRIOR = 4.2;
export const RATING_PRIOR_WEIGHT = 20;

export function weightedRating(rating, reviews) {
  const r = Number(rating) || 0;
  const n = Number(reviews) || 0;
  if (r <= 0) return 0;
  return (r * n + RATING_PRIOR * RATING_PRIOR_WEIGHT) / (n + RATING_PRIOR_WEIGHT);
}

export function compareWeighted(a, b) {
  const dw = weightedRating(b.os?.rating, b.os?.reviews) - weightedRating(a.os?.rating, a.os?.reviews);
  if (dw) return dw;
  const dr = (b.os?.reviews || 0) - (a.os?.reviews || 0);
  if (dr) return dr;
  return (b.score || 0) - (a.score || 0) || a.name.localeCompare(b.name);
}
