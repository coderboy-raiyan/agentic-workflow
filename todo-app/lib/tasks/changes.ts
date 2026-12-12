import { toInputValue } from "./dates.ts";
import { reminderOf } from "./reminders.ts";
import type { Task, TaskInput } from "./types";

/** What saving `input` would change on a task. Times are compared to the minute. */
export function taskChanges(task: Task, input: TaskInput) {
  const changes = {
    title: input.title !== task.title,
    time: toInputValue(new Date(input.dueAt)) !== toInputValue(new Date(task.dueAt)),
    notes: input.notes !== task.notes,
    reminder: reminderOf(input) !== reminderOf(task),
    added: input.tags.filter((t) => !task.tags.includes(t)),
    removed: task.tags.filter((t) => !input.tags.includes(t)),
  };
  const any = changes.title || changes.time || changes.notes || changes.reminder || changes.added.length > 0 || changes.removed.length > 0;
  return any ? changes : null;
}
