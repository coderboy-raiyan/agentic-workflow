"use client";

import { format } from "date-fns";
import { useCallback, useMemo, useRef, useState } from "react";
import { useFilters } from "@/hooks/useFilters";
import { useHotkeys } from "@/hooks/useHotkeys";
import { useNow } from "@/hooks/useNow";
import { useReminders } from "@/hooks/useReminders";
import { applyFilters, hasActiveFilters } from "@/lib/tasks/filters";
import { groupTasks } from "@/lib/tasks/grouping";
import { moveTargets, OTHERS, renameInList, replaceTag, retag } from "@/lib/tasks/tags";
import type { Task, TaskInput } from "@/lib/tasks/types";
import { useTasks } from "@/state/TasksProvider";
import { AlertSettings } from "./AlertSettings";
import { AlertStack } from "./AlertStack";
import { Confirm } from "./Confirm";
import { FilterBar } from "./FilterBar";
import { BellIcon, PlusIcon } from "./icons";
import { Modal } from "./Modal";
import { TagDelete } from "./TagDelete";
import { TagForm } from "./TagForm";
import { TagManager } from "./TagManager";
import { TaskForm } from "./TaskForm";
import { TaskList } from "./TaskList";
import { ThemeToggle } from "./ThemeToggle";
import { UndoToast } from "./UndoToast";

/** A deleted task, or the tags (and tag filter) from before a tag change. */
type Undo = { id: number; message: string } & (
  | { task: Task }
  | { tags: { id: string; tags: string[] }[]; order: string[]; filterTags?: string[] }
);

/** Which step of the tag dialog is showing. */
type TagDialog =
  | { step: "list" }
  | {
      /** "back" is the edit step again, after leaving the delete step. */
      step: "edit" | "back" | "delete";
      tag: string;
      /** Opened from the list, so finishing returns there. */
      fromList: boolean;
    };

// A new id restarts the undo timer.
let undoCount = 0;
const nextUndoId = () => ++undoCount;

export function Agenda() {
  const { tasks, error, add, update, toggle, remove, restore, setTags, tags: allTags, saveTags } = useTasks();
  const { filters, setFilters, clearFilters } = useFilters();
  const now = useNow();
  const searchRef = useRef<HTMLInputElement>(null);
  // "new", a task being edited, or closed.
  const [editing, setEditing] = useState<Task | "new" | null>(null);
  const [tagDialog, setTagDialog] = useState<TagDialog | null>(null);
  // The delete step was opened from the list, not through the edit step.
  const [directDelete, setDirectDelete] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [undo, setUndo] = useState<Undo | null>(null);

  useHotkeys(
    useMemo(
      () => ({
        n: () => setEditing("new"),
        "/": () => searchRef.current?.focus(),
      }),
      [],
    ),
  );

  const openTask = (id: string) => {
    const found = tasks?.find((t) => t.id === id);
    if (!found) return;
    setTagDialog(null);
    setAlertsOpen(false);
    setEditing(found);
  };
  const reminders = useReminders(tasks, openTask);
  const groups = tasks ? groupTasks(applyFilters(tasks, filters, now), now) : [];
  const openCount = tasks?.filter((t) => !t.done).length ?? 0;
  const task = editing === "new" ? null : editing;
  const uses = (tag: string) => tasks?.filter((t) => t.tags.includes(tag)).length ?? 0;
  const openedTag = tagDialog && tagDialog.step !== "list" ? tagDialog : null;
  const tagCount = openedTag ? uses(openedTag.tag) : 0;

  const close = () => setEditing(null);
  const submit = (input: TaskInput) => {
    if (task) update(task.id, input);
    else add(input);
    close();
  };
  const destroy = (t: Task) => {
    remove(t.id);
    setUndo({ id: nextUndoId(), message: `Deleted “${t.title}”`, task: t });
    close();
  };

  /** Renames a tag on every task; deleting is a rename to the chosen tag. */
  const changeTag = (from: string, to: string, message: string) => {
    if (!tasks) return;
    const before = tasks.filter((t) => t.tags.includes(from)).map((t) => ({ id: t.id, tags: t.tags }));
    // A filter on the old name follows it, so the tasks don't vanish.
    const filtered = filters.tags.includes(from);
    setTags(retag(tasks, from, to));
    saveTags(renameInList(allTags, from, to));
    // With no tasks to follow, the filter just drops the tag.
    if (filtered) setFilters({ tags: before.length ? replaceTag(filters.tags, from, to) : filters.tags.filter((t) => t !== from) });
    setUndo({ id: nextUndoId(), message, tags: before, order: allTags, filterTags: filtered ? filters.tags : undefined });
    leaveTag();
  };
  const openTag = (tag: string, fromList = false, step: "edit" | "delete" = "edit") => {
    setDirectDelete(step === "delete");
    setTagDialog({ step, tag, fromList });
  };
  const closeTags = () => setTagDialog(null);
  /** Done with one tag: back to the list if it was opened from there. */
  const leaveTag = () => setTagDialog((d) => (d && d.step !== "list" && d.fromList ? { step: "list" } : null));
  const leaveDelete = () => (directDelete ? leaveTag() : setTagDialog((d) => d && d.step !== "list" ? { ...d, step: "back" } : d));
  const dismiss = useCallback(() => setUndo(null), []);
  const revert = () => {
    if (!undo) return;
    if ("task" in undo) restore(undo.task);
    else {
      setTags(undo.tags);
      saveTags(undo.order);
      if (undo.filterTags) setFilters({ tags: undo.filterTags });
    }
    dismiss();
  };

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
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <button type="button" onClick={() => { reminders.refreshSupport(); setAlertsOpen(true); }} aria-label={`Task alerts: ${reminders.enabled ? "on" : "off"}`} title="Task alerts" className={`btn size-10 px-0! ${reminders.enabled ? "btn-accent" : ""}`}>
            <BellIcon />
          </button>
          <button type="button" onClick={() => setTagDialog({ step: "list" })} className="btn h-10">
            Manage tags
          </button>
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
          <TaskList groups={groups} onToggle={toggle} onEdit={setEditing} onDelete={destroy} onEditTag={(tag) => openTag(tag)} />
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
        <TaskForm key={task?.id ?? "new"} task={task} suggestions={allTags} otherUses={(tag) => tasks?.filter((t) => t.id !== task?.id && t.tags.includes(tag)).length ?? 0} onSubmit={submit} onCancel={close} onDelete={task ? () => destroy(task) : undefined} />
      </Modal>

      <Modal open={tagDialog !== null} title={!openedTag ? "Manage tags" : openedTag.step === "delete" ? "Delete tag" : "Edit tag"} onClose={closeTags}>
        {tagDialog?.step === "list" && (
          <TagManager
            tags={allTags}
            uses={uses}
            onCreate={(tag) => saveTags([...allTags, tag])}
            onReorder={saveTags}
            onEdit={(tag) => openTag(tag, true)}
            onDelete={(tag) => openTag(tag, true, "delete")}
            undo={undo && { message: undo.message, onUndo: revert }}
          />
        )}
        {openedTag &&
          (openedTag.step !== "delete" ? (
            <TagForm
              key={openedTag.tag}
              tag={openedTag.tag}
              count={tagCount}
              existing={allTags}
              focusDelete={openedTag.step === "back"}
              onRename={(name) => changeTag(openedTag.tag, name, `${allTags.includes(name) ? "Merged" : "Renamed"} “${openedTag.tag}” ${allTags.includes(name) ? "into" : "to"} “${name}”`)}
              onDelete={() => setTagDialog({ ...openedTag, step: "delete" })}
              onCancel={leaveTag}
            />
          ) : tagCount === 0 ? (
            <Confirm key={openedTag.tag} confirmLabel="Delete tag" onBack={leaveDelete} onConfirm={() => changeTag(openedTag.tag, OTHERS, `Deleted tag “${openedTag.tag}”`)}>
              <p className="text-sm text-ink-2">No task uses “{openedTag.tag}”. Delete it?</p>
            </Confirm>
          ) : (
            <TagDelete
              key={openedTag.tag}
              tag={openedTag.tag}
              count={tagCount}
              targets={moveTargets(allTags, openedTag.tag)}
              onBack={leaveDelete}
              onConfirm={(to) => changeTag(openedTag.tag, to, `Deleted “${openedTag.tag}”, tasks moved to “${to}”`)}
            />
          ))}
      </Modal>

      <Modal open={alertsOpen} title="Alerts" onClose={() => setAlertsOpen(false)}>
        <AlertSettings enabled={reminders.enabled} support={reminders.support} onTurnOn={reminders.turnOn} onTurnOff={reminders.turnOff} onTest={reminders.test} />
      </Modal>

      <AlertStack alerts={reminders.inApp} onOpen={openTask} onDismiss={reminders.dismiss} />

      <UndoToast id={undo?.id ?? null} message={undo?.message ?? ""} onDismiss={dismiss} onUndo={revert} />
    </main>
  );
}
