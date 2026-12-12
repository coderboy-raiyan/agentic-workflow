export type Task = {
  id: string;
  title: string;
  notes: string;
  /** ISO 8601 timestamp. */
  dueAt: string;
  tags: string[];
  done: boolean;
  /** Minutes before `dueAt` to alert; null for no alert, missing for the default. */
  remindBefore?: number | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type TaskInput = Pick<Task, "title" | "notes" | "dueAt" | "tags" | "remindBefore">;
