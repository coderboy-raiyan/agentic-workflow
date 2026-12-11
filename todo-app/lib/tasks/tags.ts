export const normalizeTag = (s: string) =>
  s.trim().replace(/^#+/, "").replace(/\s+/g, " ").toLowerCase();

const DOTS = ["#c46456", "#d99f2b", "#5f8fbf", "#7f9a6a", "#9a6b86", "#74767d"];

/** The same tag name always gets the same color. */
export function tagColor(tag: string) {
  let hash = 0;
  for (const ch of tag) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return DOTS[hash % DOTS.length];
}
