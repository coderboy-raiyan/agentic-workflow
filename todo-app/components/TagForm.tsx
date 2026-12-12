"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { cleanTagName, OTHERS } from "@/lib/tasks/tags";
import { Confirm } from "./Confirm";
import { TrashIcon } from "./icons";
import { Label } from "./Label";

type Props = {
  tag: string;
  /** How many tasks carry this tag. */
  count: number;
  existing: string[];
  /** Set when returning from the delete step, to put focus back. */
  focusDelete: boolean;
  onRename: (name: string) => void;
  onDelete: () => void;
  onCancel: () => void;
};

export function TagForm({ tag, count, existing, focusDelete, onRename, onDelete, onCancel }: Props) {
  const [name, setName] = useState(tag);
  const [missing, setMissing] = useState(false);
  const next = cleanTagName(name);
  const merging = next !== tag && existing.includes(next);
  const deleteButton = useRef<HTMLButtonElement>(null);
  const [confirming, setConfirming] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (focusDelete) deleteButton.current?.focus();
  }, [focusDelete]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!next) setMissing(true);
    else if (next === tag) onCancel();
    // Nothing to warn about when no task carries it.
    else if (count === 0) onRename(next);
    else setConfirming(true);
  };

  if (confirming) {
    return (
      <Confirm
        confirmLabel={merging ? "Merge" : count === 1 ? "Rename" : "Rename all"}
        onConfirm={() => onRename(next)}
        onBack={() => {
          flushSync(() => setConfirming(false));
          input.current?.focus();
        }}
      >
        <p className="text-sm text-ink-2">
          “{tag}” is used by <strong className="text-ink">{count} {count === 1 ? "task" : "tasks"}</strong>.{" "}
          {merging
            ? `Merge it into “${next}”, which already exists?`
            : `Rename it to “${next}”${count === 1 ? "" : " on all of them"}?`}
        </p>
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
        <Label htmlFor="tag-name">Name</Label>
        <input ref={input} id="tag-name" data-autofocus value={name} onChange={(e) => setName(e.target.value)} aria-invalid={missing && !next} aria-describedby="tag-usage" className="field" autoComplete="off" />
        {missing && !next && <p role="alert" className="mt-1 text-sm text-accent-ink">Give the tag a name.</p>}
        <p id="tag-usage" className="mt-1 text-sm text-ink-2">
          Used by {count} {count === 1 ? "task" : "tasks"}.
        </p>
        <p aria-live="polite" className="text-sm text-accent-ink">
          {merging && `“${next}” already exists. Saving merges the two tags.`}
        </p>
      </div>
      {tag === OTHERS && <p className="text-sm text-ink-3">“{OTHERS}” is a default tag, so it can&apos;t be deleted.</p>}
      <div className="flex items-center gap-3 pt-1">
        {tag !== OTHERS && (
          <button ref={deleteButton} type="button" onClick={onDelete} className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-semibold text-accent-ink hover:underline">
            <TrashIcon /> Delete
          </button>
        )}
        <button type="button" onClick={onCancel} className="btn ml-auto">Cancel</button>
        <button type="submit" className="btn btn-accent">{merging ? "Merge" : "Save"}</button>
      </div>
    </form>
  );
}
