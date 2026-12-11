import { format, isSameDay, isSameYear, addDays } from "date-fns";

/** Value for <input type="datetime-local">, in local time. */
export const toInputValue = (d: Date) => format(d, "yyyy-MM-dd'T'HH:mm");

export const formatTime = (iso: string) => format(new Date(iso), "HH:mm");

export function dayLabel(day: Date, now: Date) {
  if (isSameDay(day, now)) return "Today";
  if (isSameDay(day, addDays(now, 1))) return "Tomorrow";
  if (isSameDay(day, addDays(now, -1))) return "Yesterday";
  return format(day, isSameYear(day, now) ? "EEE d MMM" : "EEE d MMM yyyy");
}

export function nextFullHour(now: Date) {
  const d = new Date(now);
  d.setHours(d.getHours() + 1, 0, 0, 0);
  return d;
}
