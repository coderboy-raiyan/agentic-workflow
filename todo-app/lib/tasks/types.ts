export type Task = {
  id: string;
  title: string;
  notes: string;
  /** ISO 8601 timestamp. */
  dueAt: string;
  tags: string[];
  done: boolean;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type TaskInput = Pick<Task, "title" | "notes" | "dueAt" | "tags">;
