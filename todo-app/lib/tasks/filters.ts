import { addDays, endOfDay, endOfWeek, format, startOfDay, startOfWeek } from "date-fns";
import type { Task } from "./types";

export const RANGES = [
  { id: "", label: "Any time" },
  { id: "overdue", label: "Overdue" },
  { id: "today", label: "Today" },
  { id: "tomorrow", label: "Tomorrow" },
  { id: "week", label: "This week" },
  { id: "next7", label: "Next 7 days" },
  { id: "custom", label: "Custom" },
] as const;

export type Range = (typeof RANGES)[number]["id"];
export const STATUSES = ["open", "done", "all"] as const;
export type Status = (typeof STATUSES)[number];

export type Filters = {
  q: string;
  tags: string[];
  range: Range;
  /** datetime-local values, used when range is "custom". */
  from: string;
  to: string;
  status: Status;
};

export const EMPTY_FILTERS: Filters = { q: "", tags: [], range: "", from: "", to: "", status: "open" };

export const hasActiveFilters = (f: Filters) =>
  !!(f.q || f.tags.length || f.range || f.status !== "open");

export function resolveRange(f: Filters, now: Date): { from?: Date; to?: Date } {
  switch (f.range) {
    case "overdue":
      return { to: now };
    case "today":
      return { from: startOfDay(now), to: endOfDay(now) };
    case "tomorrow":
      return { from: startOfDay(addDays(now, 1)), to: endOfDay(addDays(now, 1)) };
    case "week":
      return { from: startOfWeek(now, { weekStartsOn: 1 }), to: endOfWeek(now, { weekStartsOn: 1 }) };
    case "next7":
      return { from: startOfDay(now), to: endOfDay(addDays(now, 6)) };
    case "custom": {
      // The "to" minute is inclusive.
      const to = f.to ? new Date(f.to) : undefined;
      to?.setSeconds(59, 999);
      return { from: f.from ? new Date(f.from) : undefined, to };
    }
    default:
      return {};
  }
}

function haystack(t: Task) {
  const d = new Date(t.dueAt);
  return [t.title, t.notes, t.tags.join(" "), format(d, "EEEE d MMMM yyyy"), format(d, "EEE MMM d HH:mm")]
    .join("\n")
    .toLowerCase();
}

export function applyFilters(tasks: Task[], f: Filters, now: Date): Task[] {
  const words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
  const { from, to } = resolveRange(f, now);

  return tasks.filter((t) => {
    if (f.status === "open" && t.done) return false;
    if (f.status === "done" && !t.done) return false;
    if (f.range === "overdue" && t.done) return false;
    if (f.tags.length && !f.tags.some((tag) => t.tags.includes(tag))) return false;
    const due = new Date(t.dueAt);
    if (from && due < from) return false;
    if (to && due > to) return false;
    if (words.length) {
      const hay = haystack(t);
      if (!words.every((w) => hay.includes(w))) return false;
    }
    return true;
  });
}
