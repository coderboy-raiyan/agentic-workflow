"use client";

import { useState } from "react";
import { nextFullHour, toInputValue } from "@/lib/tasks/dates";
import type { Task, TaskInput } from "@/lib/tasks/types";
import { TrashIcon } from "./icons";
import { addTag, TagInput } from "./TagInput";

type Props = {
  task: Task | null;
  suggestions: string[];
  onSubmit: (input: TaskInput) => void;
  onCancel: () => void;
  onDelete?: () => void;
};

const Label = ({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) => (
  <label htmlFor={htmlFor} className="mb-1 block font-mono text-xs font-semibold tracking-widest text-accent-ink uppercase">
    {children}
  </label>
);

export function TaskForm({ task, suggestions, onSubmit, onCancel, onDelete }: Props) {
  const [title, setTitle] = useState(task?.title ?? "");
  const [due, setDue] = useState(() => toInputValue(task ? new Date(task.dueAt) : nextFullHour(new Date())));
  const [tags, setTags] = useState(task?.tags ?? []);
  const [draft, setDraft] = useState("");
  const [notes, setNotes] = useState(task?.notes ?? "");
  const [errors, setErrors] = useState<{ title?: string; due?: string }>({});

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next = {
      title: title.trim() ? undefined : "Write what needs doing.",
      due: due && !Number.isNaN(new Date(due).getTime()) ? undefined : "Pick a date and time.",
    };
    setErrors(next);
    if (next.title || next.due) return;
    onSubmit({
      title: title.trim(),
      notes: notes.trim(),
      dueAt: new Date(due).toISOString(),
      tags: addTag(tags, draft),
    });
  };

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
        <input id="task-title" data-autofocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Send the invoice" aria-invalid={!!errors.title} className="field" autoComplete="off" />
        {errors.title && <p role="alert" className="mt-1 text-sm text-accent-ink">{errors.title}</p>}
      </div>
      <div>
        <Label htmlFor="task-due">Time</Label>
        <input id="task-due" type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} aria-invalid={!!errors.due} className="field font-mono" />
        {errors.due && <p role="alert" className="mt-1 text-sm text-accent-ink">{errors.due}</p>}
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
