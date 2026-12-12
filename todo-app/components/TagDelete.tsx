"use client";

import { useEffect, useRef, useState } from "react";
import { cleanTagName, OTHERS } from "@/lib/tasks/tags";
import { PlusIcon } from "./icons";
import { Label } from "./Label";
import { TagDot } from "./Tag";

type Props = {
  tag: string;
  /** How many tasks carry this tag. */
  count: number;
  /** Tags the tasks can move to. */
  targets: string[];
  onBack: () => void;
  onConfirm: (to: string) => void;
};

/** The "New tag" choice. A real tag is never empty. */
const NEW = "";

const chip =
  "inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-line px-3 py-1 text-sm font-medium text-ink-2 hover:border-edge has-checked:border-edge has-checked:bg-accent has-checked:text-white has-checked:shadow-hard-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent";

/** Second step of the tag dialog: confirm the delete and pick where the tasks go. */
export function TagDelete({ tag, count, targets, onBack, onConfirm }: Props) {
  const [to, setTo] = useState(OTHERS);
  const [name, setName] = useState("");
  const [tried, setTried] = useState(false);
  const choices = useRef<HTMLFieldSetElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  // Jump to the name field after a click, but not while arrowing through the choices.
  const clickedNew = useRef(false);

  const created = cleanTagName(name);
  const problem = !created ? "Give the new tag a name." : created === tag ? `“${tag}” is the tag being deleted.` : "";

  useEffect(() => {
    if (to === NEW && clickedNew.current) nameInput.current?.focus();
    clickedNew.current = false;
  }, [to]);

  // The Delete button that opened this step is gone, so focus has to move here.
  useEffect(() => {
    choices.current?.querySelector<HTMLInputElement>("input:checked")?.focus();
  }, []);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (to !== NEW) onConfirm(to);
        else if (!problem) onConfirm(created);
        else {
          setTried(true);
          nameInput.current?.focus();
        }
      }}
      className="space-y-4"
    >
      <p className="text-sm text-ink-2">
        “{tag}” will be removed from {count} {count === 1 ? "task" : "tasks"}. The tasks themselves are kept.
      </p>
      <fieldset ref={choices}>
        <legend className="mb-2 font-mono text-xs font-semibold tracking-widest text-accent-ink uppercase">Move tasks to</legend>
        <div className="flex max-h-44 flex-wrap gap-2 overflow-y-auto p-1">
          {targets.map((target) => (
            <label key={target} className={chip}>
              <input type="radio" name="move-to" value={target} checked={to === target} onChange={() => setTo(target)} className="sr-only" />
              <TagDot tag={target} />
              {target}
            </label>
          ))}
          <label className={chip} onPointerDown={() => (clickedNew.current = true)}>
            <input type="radio" name="move-to" value={NEW} checked={to === NEW} onChange={() => setTo(NEW)} className="sr-only" />
            <PlusIcon className="size-3.5" />
            New tag
          </label>
        </div>
      </fieldset>
      {to === NEW && (
        <div>
          <Label htmlFor="new-tag">New tag name</Label>
          <input ref={nameInput} id="new-tag" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={tried && !!problem} className="field" autoComplete="off" />
          {tried && problem && <p role="alert" className="mt-1 text-sm text-accent-ink">{problem}</p>}
        </div>
      )}
      <div className="flex items-center justify-end gap-3 pt-1">
        <button type="button" onClick={onBack} className="btn">Back</button>
        <button type="submit" className="btn btn-accent">Delete and move</button>
      </div>
    </form>
  );
}
