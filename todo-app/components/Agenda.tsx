"use client";

import { format } from "date-fns";
import { useCallback, useMemo, useRef, useState } from "react";
import { useFilters } from "@/hooks/useFilters";
import { useHotkeys } from "@/hooks/useHotkeys";
import { useNow } from "@/hooks/useNow";
import { applyFilters, hasActiveFilters } from "@/lib/tasks/filters";
import { groupTasks } from "@/lib/tasks/grouping";
import type { Task, TaskInput } from "@/lib/tasks/types";
import { useTasks } from "@/state/TasksProvider";
import { FilterBar } from "./FilterBar";
import { PlusIcon } from "./icons";
import { Modal } from "./Modal";
import { TaskForm } from "./TaskForm";
import { TaskList } from "./TaskList";
import { ThemeToggle } from "./ThemeToggle";
import { UndoToast } from "./UndoToast";

export function Agenda() {
  const { tasks, error, add, update, toggle, remove, restore } = useTasks();
  const { filters, setFilters, clearFilters } = useFilters();
  const now = useNow();
  const searchRef = useRef<HTMLInputElement>(null);
  // "new", a task being edited, or closed.
  const [editing, setEditing] = useState<Task | "new" | null>(null);
  const [deleted, setDeleted] = useState<Task | null>(null);

  useHotkeys(
    useMemo(
      () => ({
        n: () => setEditing("new"),
        "/": () => searchRef.current?.focus(),
      }),
      [],
    ),
  );

  const allTags = useMemo(() => [...new Set(tasks?.flatMap((t) => t.tags))].sort(), [tasks]);
  const groups = tasks ? groupTasks(applyFilters(tasks, filters, now), now) : [];
  const openCount = tasks?.filter((t) => !t.done).length ?? 0;
  const task = editing === "new" ? null : editing;

  const close = () => setEditing(null);
  const submit = (input: TaskInput) => {
    if (task) update(task.id, input);
    else add(input);
    close();
  };
  const destroy = (t: Task) => {
    remove(t.id);
    setDeleted(t);
    close();
  };
  const dismiss = useCallback(() => setDeleted(null), []);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pt-8 pb-28 sm:pt-14">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          {/* The date is only known in the browser. */}
          <p suppressHydrationWarning className="font-mono text-xs font-semibold tracking-[0.22em] text-accent-ink uppercase">
            {`// ${format(now, "EEEE d MMMM")}`}
          </p>
          <h1 className="mt-1 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Your <span className="mark">agenda</span>
          </h1>
          <p className="mt-2 h-5 text-sm text-ink-2">
            {tasks && `${openCount} open ${openCount === 1 ? "task" : "tasks"}`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button type="button" onClick={() => setEditing("new")} className="btn btn-accent h-10" title="New task (N)">
            <PlusIcon /> New task
          </button>
        </div>
      </header>

      <FilterBar filters={filters} tags={allTags} searchRef={searchRef} onChange={setFilters} onClear={clearFilters} />

      {error && <p role="alert" className="panel mb-6 px-4 py-3 text-sm text-accent-ink">{error}</p>}

      {tasks === null ? (
        <div aria-label="Loading tasks" className="panel divide-y divide-dashed divide-line">
          {[0, 1, 2].map((i) => (
            <div key={i} className="px-4 py-4"><div className="h-4 w-2/3 animate-pulse rounded bg-sunken" /></div>
          ))}
        </div>
      ) : (
        <>
          <TaskList groups={groups} onToggle={toggle} onEdit={setEditing} onDelete={destroy} />
          {groups.length === 0 && (
            <div className="rounded-2xl border-2 border-dashed border-line px-6 py-12 text-center">
              <p className="font-display text-lg font-bold">
                {tasks.length === 0 ? "No tasks yet" : hasActiveFilters(filters) ? "Nothing matches these filters" : "Everything is done"}
              </p>
              <p className="mt-1 text-sm text-ink-2">
                {tasks.length > 0 && hasActiveFilters(filters) ? (
                  <button type="button" onClick={clearFilters} className="cursor-pointer underline underline-offset-4">Clear filters</button>
                ) : (
                  <>Press <kbd className="rounded border border-edge px-1.5 font-mono text-xs">N</kbd> to add one.</>
                )}
              </p>
            </div>
          )}
        </>
      )}

      <Modal open={editing !== null} title={task ? "Edit task" : "New task"} onClose={close}>
        <TaskForm key={task?.id ?? "new"} task={task} suggestions={allTags} onSubmit={submit} onCancel={close} onDelete={task ? () => destroy(task) : undefined} />
      </Modal>

      <UndoToast
        task={deleted}
        onDismiss={dismiss}
        onUndo={() => {
          if (deleted) restore(deleted);
          dismiss();
        }}
      />
    </main>
  );
}
