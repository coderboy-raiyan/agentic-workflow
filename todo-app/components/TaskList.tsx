"use client";

import { AnimatePresence, motion } from "motion/react";
import type { TaskGroup } from "@/lib/tasks/grouping";
import type { Task } from "@/lib/tasks/types";
import { TaskRow } from "./TaskRow";

type Props = {
  groups: TaskGroup[];
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onEditTag: (tag: string) => void;
};

export function TaskList({ groups, onToggle, onEdit, onDelete, onEditTag }: Props) {
  return (
    <div className="relative">
      <AnimatePresence mode="popLayout" initial={false}>
        {groups.map((group) => (
          <motion.section key={group.key} layout="position" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mb-8 w-full">
            <h2 className="mb-2 flex items-baseline gap-2 font-display text-lg font-medium">
              <span className={group.key === "overdue" || group.label === "Today" ? "mark" : ""}>{group.label}</span>
              <span className="font-mono text-xs font-medium text-ink-3">{group.tasks.length}</span>
            </h2>
            <ul className="panel relative overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                {group.tasks.map((task) => (
                  <TaskRow key={task.id} task={task} overdue={group.key === "overdue"} onToggle={() => onToggle(task.id)} onEdit={() => onEdit(task)} onDelete={() => onDelete(task)} onEditTag={onEditTag} />
                ))}
              </AnimatePresence>
            </ul>
          </motion.section>
        ))}
      </AnimatePresence>
    </div>
  );
}
