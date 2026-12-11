"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";
import type { Task } from "@/lib/tasks/types";

type Props = { task: Task | null; onUndo: () => void; onDismiss: () => void };

export function UndoToast({ task, onUndo, onDismiss }: Props) {
  useEffect(() => {
    if (!task) return;
    const id = window.setTimeout(onDismiss, 6000);
    return () => window.clearTimeout(id);
  }, [task, onDismiss]);

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4">
      <AnimatePresence>
        {task && (
          <motion.div key={task.id} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} className="panel pointer-events-auto flex max-w-md items-center gap-4 py-2.5 pr-2.5 pl-4">
            <span className="min-w-0 truncate text-sm">Deleted “{task.title}”</span>
            <button type="button" onClick={onUndo} className="btn btn-accent">Undo</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
