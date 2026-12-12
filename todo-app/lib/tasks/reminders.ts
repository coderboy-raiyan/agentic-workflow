import type { Task } from "./types";

export const DEFAULT_REMINDER = 5;

/** Minutes before the task's time; null means no alert. */
export const REMINDER_OPTIONS: { value: number | null; label: string }[] = [
  { value: null, label: "No alert" },
  { value: 0, label: "At the time" },
  { value: 5, label: "5 minutes before" },
  { value: 10, label: "10 minutes before" },
  { value: 30, label: "30 minutes before" },
  { value: 60, label: "1 hour before" },
  { value: 1440, label: "1 day before" },
];

export const MISSED_WINDOW = 24 * 60 * 60_000;

/** Tasks saved before alerts existed get the default. */
export const reminderOf = (t: { remindBefore?: number | null }) =>
  t.remindBefore === undefined ? DEFAULT_REMINDER : t.remindBefore;

export const reminderLabel = (value: number | null) =>
  REMINDER_OPTIONS.find((o) => o.value === value)?.label ?? `${value} minutes before`;

export function alertTime(t: Task) {
  const minutes = reminderOf(t);
  return minutes === null ? null : new Date(t.dueAt).getTime() - minutes * 60_000;
}

/** Changes when the alert moves, so a rescheduled task alerts again. */
export const reminderKey = (t: Task) => `${t.id}@${alertTime(t)}`;

/**
 * Tasks to alert about now. `since` is when alerts were turned on: tasks that
 * were already past by then stay quiet.
 */
export function dueReminders(tasks: Task[], now: number, since: number, sent: ReadonlySet<string>) {
  return tasks.filter((t) => {
    const at = alertTime(t);
    return (
      !t.done &&
      at !== null &&
      at <= now &&
      at >= now - MISSED_WINDOW &&
      new Date(t.dueAt).getTime() >= since &&
      !sent.has(reminderKey(t))
    );
  });
}
