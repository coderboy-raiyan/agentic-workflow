import type { Task } from "./types";

/** A default tag: always offered, never deleted. */
export const OTHERS = "others";

export const normalizeTag = (s: string) =>
  s.replace(/\s+/g, " ").trim().replace(/^#+\s*/, "").toLowerCase();

/** A name typed into a single-tag field. Commas separate tags, so it cannot hold one. */
export const cleanTagName = (s: string) => normalizeTag(s.replace(/,/g, " "));

/** The saved tags in their order, then any other tag in use, always with the default one. */
export const listTags = (saved: string[], tasks: Task[]) => {
  const unsaved = new Set([OTHERS, ...tasks.flatMap((t) => t.tags)].filter((t) => !saved.includes(t)));
  return [...new Set(saved), ...[...unsaved].sort()];
};

/** Renames a tag in the list. If the new name is already there, the old one just goes. */
export const renameInList = (list: string[], from: string, to: string) =>
  list.includes(to) ? list.filter((t) => t !== from) : list.map((t) => (t === from ? to : t));

/** Moves one entry up or down, staying inside the list. */
export function moveItem(list: string[], item: string, by: number) {
  const from = list.indexOf(item);
  const to = Math.min(list.length - 1, Math.max(0, from + by));
  if (from < 0 || from === to) return list;
  const next = list.filter((t) => t !== item);
  next.splice(to, 0, item);
  return next;
}

/** Where the tasks of a deleted tag can go, the default tag first. */
export const moveTargets = (tags: string[], deleting: string) =>
  [OTHERS, ...tags.filter((t) => t !== OTHERS && t !== deleting)];

/** Swaps one tag for another in place, without ever listing a tag twice. */
export const replaceTag = (tags: string[], from: string, to: string) =>
  [...new Set(tags.map((t) => (t === from ? to : t)))];

/** The new tag lists for the tasks that carry `from`; other tasks are left out. */
export const retag = (tasks: Task[], from: string, to: string) =>
  tasks
    .filter((t) => t.tags.includes(from))
    .map((t) => ({ id: t.id, tags: replaceTag(t.tags, from, to) }));

const DOTS = ["#c46456", "#d99f2b", "#5f8fbf", "#7f9a6a", "#9a6b86", "#74767d"];

/** The same tag name always gets the same color. */
export function tagColor(tag: string) {
  let hash = 0;
  for (const ch of tag) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return DOTS[hash % DOTS.length];
}
