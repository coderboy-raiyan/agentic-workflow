import { startOfDay } from "date-fns";
import { dayLabel } from "./dates.ts";
import type { Task } from "./types";

export type TaskGroup = { key: string; label: string; tasks: Task[] };

const byTime = (a: Task, b: Task) =>
  a.dueAt.localeCompare(b.dueAt) || a.createdAt.localeCompare(b.createdAt);

/** Overdue first, then one group per day in date order. */
export function groupTasks(tasks: Task[], now: Date): TaskGroup[] {
  const overdue: TaskGroup = { key: "overdue", label: "Overdue", tasks: [] };
  const days = new Map<number, TaskGroup>();

  for (const t of [...tasks].sort(byTime)) {
    const due = new Date(t.dueAt);
    if (!t.done && due < now) {
      overdue.tasks.push(t);
      continue;
    }
    const day = startOfDay(due);
    const time = day.getTime();
    if (!days.has(time)) days.set(time, { key: String(time), label: dayLabel(day, now), tasks: [] });
    days.get(time)!.tasks.push(t);
  }

  const rest = [...days.entries()].sort((a, b) => a[0] - b[0]).map(([, g]) => g);
  return overdue.tasks.length ? [overdue, ...rest] : rest;
}
