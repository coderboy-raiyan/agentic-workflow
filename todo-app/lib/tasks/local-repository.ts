import type { TaskRepository } from "./repository";
import type { Task } from "./types";

// The only module that touches task data in localStorage.
const KEY = "todo-app:v1";

function read(): Task[] {
  const raw = localStorage.getItem(KEY);
  if (!raw) return [];
  try {
    const data = JSON.parse(raw);
    if (Array.isArray(data?.tasks)) return data.tasks;
  } catch {
    // fall through to the backup below
  }
  // Unreadable data: keep a copy, then start fresh.
  localStorage.setItem(`${KEY}:corrupt`, raw);
  localStorage.removeItem(KEY);
  return [];
}

function write(tasks: Task[]) {
  localStorage.setItem(KEY, JSON.stringify({ version: 1, tasks }));
}

export const localRepository: TaskRepository = {
  async list() {
    return read();
  },
  async create(task) {
    write([...read().filter((t) => t.id !== task.id), task]);
    return task;
  },
  async update(id, patch) {
    const tasks = read();
    const current = tasks.find((t) => t.id === id);
    if (!current) throw new Error(`Task ${id} not found`);
    const next = { ...current, ...patch, id };
    write(tasks.map((t) => (t.id === id ? next : t)));
    return next;
  },
  async remove(id) {
    write(read().filter((t) => t.id !== id));
  },
};
