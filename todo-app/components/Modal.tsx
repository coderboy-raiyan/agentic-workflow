"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useMounted } from "@/hooks/useMounted";
import { CloseIcon } from "./icons";

type Props = { open: boolean; title: string; onClose: () => void; children: React.ReactNode };

/** Centered dialog on wide screens, bottom sheet on phones. */
export function Modal(props: Props) {
  const mounted = useMounted();
  if (!mounted) return null;
  return createPortal(<AnimatePresence>{props.open && <Dialog {...props} />}</AnimatePresence>, document.body);
}

function Dialog({ title, onClose, children }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const sheet = window.matchMedia("(max-width: 639px)").matches;

  // Remember the trigger, lock page scroll, and give focus back on close.
  useEffect(() => {
    const trigger = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    return () => {
      document.body.style.overflow = overflow;
      if (trigger?.isConnected) trigger.focus();
    };
  }, []);

  // When the content changes and the focused control goes away, keep focus inside.
  useEffect(() => {
    const el = panel.current;
    if (el && !el.contains(document.activeElement)) (el.querySelector<HTMLElement>("[data-autofocus]") ?? el).focus();
  });

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") onClose();
    if (e.key !== "Tab") return;
    const items = [...(panel.current?.querySelectorAll<HTMLElement>("button, input, textarea, select, [href]") ?? [])];
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) {
      e.preventDefault();
      last?.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first?.focus();
    }
  };

  const hidden = sheet ? { y: "100%" } : { opacity: 0, y: 24, scale: 0.96 };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" onKeyDown={onKeyDown}>
      <motion.div className="absolute inset-0 bg-black/45" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        layoutScroll
        className="panel relative outline-none! max-h-[92dvh] w-full overflow-y-auto p-5 max-sm:rounded-b-none! sm:max-w-lg sm:p-6"
        initial={hidden}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={hidden}
        transition={{ type: "spring", stiffness: 420, damping: 34 }}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold"><span className="mark">{title}</span></h2>
          <button type="button" onClick={onClose} aria-label="Close" className="cursor-pointer rounded-full p-1.5 hover:bg-sunken">
            <CloseIcon className="size-5" />
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}
