"use client";

import { Reorder, useDragControls } from "motion/react";
import { useRef, useState } from "react";
import { cleanTagName, moveItem, OTHERS } from "@/lib/tasks/tags";
import { GripIcon, PencilIcon, PlusIcon, TrashIcon } from "./icons";
import { TagDot } from "./Tag";

type Props = {
  tags: string[];
  /** How many tasks carry a tag. */
  uses: (tag: string) => number;
  onCreate: (tag: string) => void;
  onReorder: (tags: string[]) => void;
  onEdit: (tag: string) => void;
  onDelete: (tag: string) => void;
  /** Shown here because the toast sits behind the dialog. */
  undo: { message: string; onUndo: () => void } | null;
};

/** The list of all tags: create, reorder, edit and delete. */
export function TagManager({ tags, uses, onCreate, onReorder, onEdit, onDelete, undo }: Props) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [announcement, setAnnouncement] = useState("");

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    const tag = cleanTagName(name);
    if (!tag) setError("Give the tag a name.");
    else if (tags.includes(tag)) setError(`“${tag}” already exists.`);
    else {
      onCreate(tag);
      setName("");
      setError("");
      setAnnouncement(`${tag} added`);
    }
  };

  const move = (tag: string, by: number) => {
    const next = moveItem(tags, tag, by);
    if (next === tags) return;
    onReorder(next);
    setAnnouncement(`${tag} moved to position ${next.indexOf(tag) + 1} of ${next.length}`);
  };

  return (
    <div className="space-y-4">
      {undo && (
        <div className="flex items-center justify-between gap-3 rounded-[10px] border-2 border-line bg-sunken py-1.5 pr-1.5 pl-3 text-sm">
          <span className="min-w-0 truncate">{undo.message}</span>
          <button type="button" onClick={undo.onUndo} className="btn btn-accent">Undo</button>
        </div>
      )}

      <form onSubmit={create} noValidate>
        <div className="flex gap-2">
          <input value={name} onChange={(e) => { setName(e.target.value); setError(""); }} placeholder="New tag name" aria-label="New tag name" aria-invalid={!!error} autoComplete="off" className="field min-w-0" />
          <button type="submit" className="btn btn-accent shrink-0">
            <PlusIcon /> Create
          </button>
        </div>
        {error && <p role="alert" className="mt-1 text-sm text-accent-ink">{error}</p>}
      </form>

      <Reorder.Group axis="y" values={tags} onReorder={onReorder} className="space-y-2">
        {tags.map((tag) => (
          <Row key={tag} tag={tag} position={tags.indexOf(tag) + 1} total={tags.length} count={uses(tag)} onMove={move} onEdit={onEdit} onDelete={onDelete} />
        ))}
      </Reorder.Group>
      <p className="text-xs text-ink-3">Drag the handle, or focus it and press the arrow keys, to change the order.</p>
      <p aria-live="polite" className="sr-only">{announcement}</p>
    </div>
  );
}

type RowProps = {
  tag: string;
  position: number;
  total: number;
  count: number;
  onMove: (tag: string, by: number) => void;
  onEdit: (tag: string) => void;
  onDelete: (tag: string) => void;
};

const iconButton = "shrink-0 cursor-pointer rounded-full p-2 text-ink-2 hover:bg-sunken hover:text-accent-ink";

function Row({ tag, position, total, count, onMove, onEdit, onDelete }: RowProps) {
  // Only the handle drags, so the list can still be scrolled by touch.
  const controls = useDragControls();
  const handle = useRef<HTMLButtonElement>(null);

  return (
    <Reorder.Item value={tag} dragListener={false} dragControls={controls} className="relative flex items-center gap-2 rounded-[10px] border-2 border-line bg-surface py-1 pr-1 pl-1">
      <button
        ref={handle}
        type="button"
        aria-label={`Move ${tag}, position ${position} of ${total}. Use the up and down arrow keys.`}
        onPointerDown={(e) => controls.start(e)}
        onKeyDown={(e) => {
          if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
          e.preventDefault();
          onMove(tag, e.key === "ArrowUp" ? -1 : 1);
          // Moving the row in the page can drop focus.
          requestAnimationFrame(() => handle.current?.focus());
        }}
        className="shrink-0 cursor-grab touch-none rounded-md p-2 text-ink-3 hover:text-ink active:cursor-grabbing"
      >
        <GripIcon />
      </button>
      <TagDot tag={tag} />
      <span className="min-w-0 flex-1 truncate text-sm font-medium">{tag}</span>
      <span className="shrink-0 font-mono text-xs text-ink-3">
        {count} {count === 1 ? "task" : "tasks"}
      </span>
      <button type="button" onClick={() => onEdit(tag)} aria-label={`Edit tag ${tag}`} className={iconButton}>
        <PencilIcon />
      </button>
      {tag === OTHERS ? (
        // Keeps the columns aligned; the default tag cannot be deleted.
        <span aria-hidden className="size-8 shrink-0" />
      ) : (
        <button type="button" onClick={() => onDelete(tag)} aria-label={`Delete tag ${tag}`} className={iconButton}>
          <TrashIcon />
        </button>
      )}
    </Reorder.Item>
  );
}
