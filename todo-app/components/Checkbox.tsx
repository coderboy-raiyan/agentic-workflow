"use client";

import { motion } from "motion/react";

export function Checkbox({ checked, label, onChange }: { checked: boolean; label: string; onChange: () => void }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`grid size-6 shrink-0 cursor-pointer place-items-center rounded-[7px] border-2 border-edge transition-colors ${checked ? "bg-accent text-white" : "bg-surface hover:bg-sunken"}`}
    >
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <motion.path d="M5 12.5 10 17.5 19 7" initial={false} animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }} transition={{ duration: 0.25 }} />
      </svg>
    </button>
  );
}
