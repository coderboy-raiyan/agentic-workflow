"use client";

import { format } from "date-fns";
import { motion } from "motion/react";
import { useState } from "react";
import { formatTime } from "@/lib/tasks/dates";
import type { Task } from "@/lib/tasks/types";
import { Checkbox } from "./Checkbox";
import { TrashIcon } from "./icons";
import { TagDot } from "./Tag";

type Props = {
  task: Task;
  overdue: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onEditTag: (tag: string) => void;
  ref?: React.Ref<HTMLLIElement>;
};

export function TaskRow({ task, overdue, onToggle, onEdit, onDelete, onEditTag, ref }: Props) {
  // Tick first, then apply the change, so the row is seen checked before it leaves.
  const [ticking, setTicking] = useState(false);
  const done = ticking ? !task.done : task.done;
  const toggle = () => {
    if (ticking) return;
    setTicking(true);
    window.setTimeout(() => {
      onToggle();
      setTicking(false);
    }, 320);
  };

  return (
    <motion.li
      ref={ref}
      layout="position"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: 40 }}
      transition={{ type: "spring", stiffness: 420, damping: 36 }}
      className="group flex items-start gap-3 border-t border-dashed border-line px-3 py-3 first:border-t-0 sm:px-4"
    >
      <time dateTime={task.dueAt} className={`w-12 shrink-0 pt-0.5 font-mono text-sm leading-5 font-semibold ${overdue ? "text-accent-ink" : "text-ink-2"}`}>
        {formatTime(task.dueAt)}
        {overdue && <span className="block text-[11px] font-medium">{format(new Date(task.dueAt), "d MMM")}</span>}
      </time>
      <Checkbox checked={done} label={`${task.done ? "Reopen" : "Complete"} ${task.title}`} onChange={toggle} />
      <div className="min-w-0 flex-1">
        <button type="button" onClick={onEdit} className="block w-full cursor-pointer text-left">
          <span className={`block font-medium break-words ${done ? "text-ink-3 line-through" : ""}`}>{task.title}</span>
          {task.notes && <span className="block truncate text-sm text-ink-3">{task.notes}</span>}
        </button>
        {task.tags.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {task.tags.map((tag) => (
              <button key={tag} type="button" onClick={() => onEditTag(tag)} aria-label={`Edit tag ${tag}`} className="inline-flex min-h-6 cursor-pointer items-center gap-1.5 rounded-full border border-transparent bg-sunken px-2 text-xs text-ink-2 hover:border-edge hover:text-ink">
                <TagDot tag={tag} />
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>
      <button type="button" onClick={onDelete} aria-label={`Delete ${task.title}`} className="shrink-0 cursor-pointer rounded-full p-1.5 text-ink-3 hover:bg-sunken hover:text-accent-ink focus-visible:opacity-100 pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100">
        <TrashIcon />
      </button>
    </motion.li>
  );
}
