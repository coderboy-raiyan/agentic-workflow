"use client";

import { AnimatePresence, motion } from "motion/react";
import type { InAppAlert } from "@/hooks/useReminders";
import { BellIcon, CloseIcon } from "./icons";

type Props = { alerts: InAppAlert[]; onOpen: (taskId: string) => void; onDismiss: (id: string) => void };

/** Alerts shown inside the app; they stay until dismissed. */
export function AlertStack({ alerts, onOpen, onDismiss }: Props) {
  return (
    <div aria-live="assertive" className="pointer-events-none fixed inset-x-0 top-3 z-[60] flex flex-col items-center gap-2 px-4">
      <AnimatePresence>
        {alerts.map((alert) => (
          <motion.div key={alert.id} initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -40, opacity: 0 }} className="panel pointer-events-auto flex w-full max-w-md items-start gap-3 py-2.5 pr-2 pl-4">
            <BellIcon className="mt-0.5 size-4 shrink-0 text-accent-ink" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold break-words">{alert.title}</p>
              <p className="line-clamp-2 text-sm text-ink-2">{alert.body}</p>
            </div>
            {alert.taskId && (
              <button type="button" onClick={() => { onOpen(alert.taskId!); onDismiss(alert.id); }} className="btn">Open</button>
            )}
            <button type="button" onClick={() => onDismiss(alert.id)} aria-label="Dismiss alert" className="cursor-pointer rounded-full p-1.5 hover:bg-sunken">
              <CloseIcon />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
