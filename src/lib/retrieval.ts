import type { Post } from "./types";

/**
 * Very small, dependency-free retriever:
 * - Lowercases & tokenizes.
 * - Scores by keyword overlap + small title boost + coordinate presence match.
 * Good enough to surface relevant snippets from your posts.
 */

const tokenize = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9\s,.\-]/g, " ").split(/\s+/).filter(Boolean);

function scoreDoc(query: string, post: Post) {
  const q = new Set(tokenize(query));
  const title = tokenize(post.title);
  const body = tokenize(post.content);

  let overlap = 0;
  for (const t of body) if (q.has(t)) overlap++;

  // Title gets a small bonus
  let titleOverlap = 0;
  for (const t of title) if (q.has(t)) titleOverlap++;

  // If question mentions “km”, “miles”, “road”, “route”, boost posts with routes
  const routeBoostTerms = ["route", "road", "miles", "km"];
  const routeBoost = post.route?.length && routeBoostTerms.some(t => q.has(t)) ? 5 : 0;

  const score = overlap + 2 * titleOverlap + routeBoost;
  return score;
}

export function topKPosts(query: string, posts: Post[], k = 4) {
  const scored = posts
    .map(p => ({ post: p, score: scoreDoc(query, p) }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);

  return scored.map(x => x.post);
}

/** Format compact, model-friendly context */
export function buildContext(posts: Post[]) {
  return posts.map(p => {
    const route = (p.route || []).map(([lat, lng]) => `${lat.toFixed(4)},${lng.toFixed(4)}`).join(" | ");
    const content = p.content.length > 1500 ? p.content.slice(0, 1500) + " …" : p.content;
    return `TITLE: ${p.title}
UPDATED: ${p.updatedAt}
ROUTE: ${route || "(no route)"}
CONTENT:
${content}`;
  }).join("\n\n---\n\n");
}
