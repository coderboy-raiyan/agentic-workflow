"use client";

import { format } from "date-fns";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { taskChanges } from "@/lib/tasks/changes";
import { nextFullHour, toInputValue } from "@/lib/tasks/dates";
import { REMINDER_OPTIONS, reminderLabel, reminderOf } from "@/lib/tasks/reminders";
import type { Task, TaskInput } from "@/lib/tasks/types";
import { Confirm } from "./Confirm";
import { TrashIcon } from "./icons";
import { Label } from "./Label";
import { TagDot } from "./Tag";
import { addTag, TagInput } from "./TagInput";

type Props = {
  task: Task | null;
  suggestions: string[];
  /** How many other tasks carry a tag. */
  otherUses: (tag: string) => number;
  onSubmit: (input: TaskInput) => void;
  onCancel: () => void;
  onDelete?: () => void;
};

const when = (iso: string) => format(new Date(iso), "EEE d MMM, HH:mm");

/** The tag part of the save confirmation: what changes here, and who else uses those tags. */
function TagChanges({ label, tags, otherUses }: { label: string; tags: string[]; otherUses: (tag: string) => number }) {
  if (!tags.length) return null;
  return (
    <div>
      <p className="mb-1 font-mono text-xs font-semibold tracking-widest text-accent-ink uppercase">{label}</p>
      <ul className="space-y-1">
        {tags.map((tag) => {
          const uses = otherUses(tag);
          return (
            <li key={tag} className="flex flex-wrap items-center gap-2 text-sm">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sunken px-2 py-px">
                <TagDot tag={tag} />
                {tag}
              </span>
              <span className="text-ink-3">
                {uses === 0 ? "No other task uses it." : `Also on ${uses} other ${uses === 1 ? "task" : "tasks"}, which stay as they are.`}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function TaskForm({ task, suggestions, otherUses, onSubmit, onCancel, onDelete }: Props) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [due, setDue] = useState(() => toInputValue(task ? new Date(task.dueAt) : nextFullHour(new Date())));
  const [tags, setTags] = useState(task?.tags ?? []);
  const [draft, setDraft] = useState("");
  const [remind, setRemind] = useState(() => reminderOf(task ?? {}));
  const [notes, setNotes] = useState(task?.notes ?? "");
  const [errors, setErrors] = useState<{ title?: string; due?: string }>({});
  // An edit waiting to be confirmed.
  const [pending, setPending] = useState<TaskInput | null>(null);
  const titleInput = useRef<HTMLInputElement>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next = {
      title: title.trim() ? undefined : "Write what needs doing.",
      due: due && !Number.isNaN(new Date(due).getTime()) ? undefined : "Pick a date and time.",
    };
    setErrors(next);
    if (next.title || next.due) return;
    const input = {
      title: title.trim(),
      notes: notes.trim(),
      dueAt: new Date(due).toISOString(),
      tags: addTag(tags, draft),
      remindBefore: remind,
    };
    if (!task) onSubmit(input);
    else if (taskChanges(task, input)) setPending(input);
    else onCancel();
  };

  const changes = task && pending && taskChanges(task, pending);
  if (task && pending && changes) {
    return (
      <Confirm
        confirmLabel="Save changes"
        onConfirm={() => onSubmit(pending)}
        onBack={() => {
          flushSync(() => setPending(null));
          titleInput.current?.focus();
        }}
      >
        <p className="text-sm text-ink-2">Save these changes to “{task.title}”?</p>
        <TagChanges label="Tags added" tags={changes.added} otherUses={otherUses} />
        <TagChanges label="Tags removed" tags={changes.removed} otherUses={otherUses} />
        {(changes.title || changes.time || changes.reminder || changes.notes) && (
          <ul className="space-y-1 text-sm break-words">
            {changes.title && <li>Task: “{pending.title}”</li>}
            {changes.time && <li>Time: {when(task.dueAt)} → {when(pending.dueAt)}</li>}
            {changes.reminder && <li>Alert: {reminderLabel(reminderOf(task))} → {reminderLabel(remind)}</li>}
            {changes.notes && <li>Notes updated</li>}
          </ul>
        )}
      </Confirm>
    );
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      onKeyDown={(e) => {
        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          e.currentTarget.requestSubmit();
        }
      }}
      className="space-y-4"
    >
      <div>
        <Label htmlFor="task-title">Task</Label>
        <input ref={titleInput} id="task-title" data-autofocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Send the invoice" aria-invalid={!!errors.title} className="field" autoComplete="off" />
        {errors.title && <p role="alert" className="mt-1 text-sm text-accent-ink">{errors.title}</p>}
      </div>
      <div>
        <Label htmlFor="task-due">Time</Label>
        <input id="task-due" type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} aria-invalid={!!errors.due} className="field font-mono" />
        {errors.due && <p role="alert" className="mt-1 text-sm text-accent-ink">{errors.due}</p>}
      </div>
      <div>
        <Label htmlFor="task-remind">Remind me</Label>
        <select id="task-remind" value={String(remind)} onChange={(e) => setRemind(e.target.value === "null" ? null : Number(e.target.value))} className="field">
          {REMINDER_OPTIONS.map((o) => (
            <option key={String(o.value)} value={String(o.value)}>{o.label}</option>
          ))}
        </select>
      </div>
      <div>
        <Label htmlFor="task-tags">Tags</Label>
        <TagInput id="task-tags" tags={tags} draft={draft} suggestions={suggestions} onTags={setTags} onDraft={setDraft} />
      </div>
      <div>
        <Label htmlFor="task-notes">Notes (optional)</Label>
        <textarea id="task-notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} className="field resize-y" />
      </div>
      <div className="flex items-center gap-3 pt-1">
        {onDelete && (
          <button type="button" onClick={onDelete} className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-accent-ink hover:underline">
            <TrashIcon /> Delete
          </button>
        )}
        <button type="button" onClick={onCancel} className="btn ml-auto">Cancel</button>
        <button type="submit" className="btn btn-accent" title="Ctrl+Enter">{task ? "Save" : "Add task"}</button>
      </div>
    </form>
  );
}
