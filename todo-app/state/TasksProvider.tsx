"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { tagRepository, taskRepository } from "@/lib/tasks";
import { listTags } from "@/lib/tasks/tags";
import type { Task, TaskInput } from "@/lib/tasks/types";

type TasksContextValue = {
  /** null until the first load finishes. */
  tasks: Task[] | null;
  error: string | null;
  /** Every tag, in the user's order. */
  tags: string[];
  saveTags: (tags: string[]) => void;
  add: (input: TaskInput) => void;
  update: (id: string, patch: Partial<Task>) => void;
  toggle: (id: string) => void;
  remove: (id: string) => void;
  restore: (task: Task) => void;
  /** Replaces the tags of several tasks at once. */
  setTags: (changes: { id: string; tags: string[] }[]) => void;
};

const TasksContext = createContext<TasksContextValue | null>(null);

// randomUUID is missing on plain-http LAN addresses.
const newId = () => crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

export function TasksProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [savedTags, setSavedTags] = useState<string[]>([]);
  const savedRef = useRef<string[]>([]);

  const saveTags = useCallback((list: string[]) => {
    savedRef.current = list;
    setSavedTags(list);
    tagRepository.save(list).catch(() => setError("Your tags could not be saved."));
  }, []);

  /** A tag stays in the list until it is deleted, even when no task uses it. */
  const remember = useCallback(
    (tags: string[]) => {
      const missing = tags.filter((t) => !savedRef.current.includes(t));
      if (missing.length) saveTags([...savedRef.current, ...new Set(missing)]);
    },
    [saveTags],
  );

  useEffect(() => {
    Promise.all([taskRepository.list(), tagRepository.list().catch(() => [])]).then(
      ([list, saved]) => {
        setTasks(list);
        saveTags(listTags(saved, list));
      },
      () => {
        setTasks([]);
        setError("Could not load your tasks.");
      },
    );
  }, [saveTags]);

  const tags = useMemo(() => listTags(savedTags, tasks ?? []), [savedTags, tasks]);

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
    const create = (task: Task) => {
      remember(task.tags);
      commit(
        (list) => [...list.filter((t) => t.id !== task.id), task],
        () => taskRepository.create(task),
      );
    };
    const update = (id: string, patch: Partial<Task>) => {
      const full = { ...patch, updatedAt: new Date().toISOString() };
      if (patch.tags) remember(patch.tags);
      commit(
        (list) => list.map((t) => (t.id === id ? { ...t, ...full } : t)),
        () => taskRepository.update(id, full),
      );
    };
    return {
      tasks,
      error,
      tags,
      saveTags,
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
      setTags: (changes) => {
        const found = changes.filter((c) => tasks?.some((t) => t.id === c.id));
        if (!found.length) return;
        remember(found.flatMap((c) => c.tags));
        const updatedAt = new Date().toISOString();
        const next = new Map(found.map((c) => [c.id, c.tags]));
        commit(
          (list) => list.map((t) => (next.has(t.id) ? { ...t, tags: next.get(t.id)!, updatedAt } : t)),
          async () => {
            // One at a time: the local repository rewrites the whole list on each save.
            for (const { id, tags } of found) await taskRepository.update(id, { tags, updatedAt });
          },
        );
      },
    };
  }, [tasks, error, tags, commit, saveTags, remember]);

  return <TasksContext.Provider value={value}>{children}</TasksContext.Provider>;
}

export function useTasks() {
  const ctx = useContext(TasksContext);
  if (!ctx) throw new Error("useTasks must be used inside TasksProvider");
  return ctx;
}
