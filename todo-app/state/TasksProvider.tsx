"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { taskRepository } from "@/lib/tasks";
import type { Task, TaskInput } from "@/lib/tasks/types";

type TasksContextValue = {
  /** null until the first load finishes. */
  tasks: Task[] | null;
  error: string | null;
  add: (input: TaskInput) => void;
  update: (id: string, patch: Partial<Task>) => void;
  toggle: (id: string) => void;
  remove: (id: string) => void;
  restore: (task: Task) => void;
};

const TasksContext = createContext<TasksContextValue | null>(null);

// randomUUID is missing on plain-http LAN addresses.
const newId = () => crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

export function TasksProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    taskRepository.list().then(setTasks, () => {
      setTasks([]);
      setError("Could not load your tasks.");
    });
  }, []);

  /** Show the change at once, then persist; reload what is stored if that fails. */
  const commit = useCallback((apply: (list: Task[]) => Task[], persist: () => Promise<unknown>) => {
    setTasks((list) => apply(list ?? []));
    persist().then(
      () => setError(null),
      () => {
        setError("That change could not be saved.");
        taskRepository.list().then(setTasks, () => {});
      },
    );
  }, []);

  const value = useMemo<TasksContextValue>(() => {
    const create = (task: Task) =>
      commit(
        (list) => [...list.filter((t) => t.id !== task.id), task],
        () => taskRepository.create(task),
      );
    const update = (id: string, patch: Partial<Task>) => {
      const full = { ...patch, updatedAt: new Date().toISOString() };
      commit(
        (list) => list.map((t) => (t.id === id ? { ...t, ...full } : t)),
        () => taskRepository.update(id, full),
      );
    };
    return {
      tasks,
      error,
      add: (input) => {
        const now = new Date().toISOString();
        create({ ...input, id: newId(), done: false, completedAt: null, createdAt: now, updatedAt: now });
      },
      update,
      toggle: (id) => {
        const task = tasks?.find((t) => t.id === id);
        if (task) update(id, { done: !task.done, completedAt: task.done ? null : new Date().toISOString() });
      },
      remove: (id) =>
        commit(
          (list) => list.filter((t) => t.id !== id),
          () => taskRepository.remove(id),
        ),
      restore: create,
    };
  }, [tasks, error, commit]);

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}

export function useTasks() {
  const ctx = useContext(TasksContext);
  if (!ctx) throw new Error("useTasks must be used inside TasksProvider");
  return ctx;
}
