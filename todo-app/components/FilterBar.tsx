"use client";

import { AnimatePresence, motion } from "motion/react";
import { hasActiveFilters, RANGES, STATUSES, type Filters } from "@/lib/tasks/filters";
import { SearchIcon } from "./icons";
import { TagDot } from "./Tag";

type Props = {
  filters: Filters;
  tags: string[];
  searchRef: React.Ref<HTMLInputElement>;
  onChange: (patch: Partial<Filters>) => void;
  onClear: () => void;
};

const chip = (active: boolean) =>
  `inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-2 px-3 py-1 text-sm font-medium transition-colors ${
    active ? "border-edge bg-accent text-white shadow-hard-sm" : "border-line bg-surface text-ink-2 hover:border-edge hover:text-ink"
  }`;

export function FilterBar({ filters, tags, searchRef, onChange, onClear }: Props) {
  // Keep selected tags visible even if no task has them any more.
  const allTags = [...new Set([...tags, ...filters.tags])].sort();
  const toggleTag = (tag: string) =>
    onChange({ tags: filters.tags.includes(tag) ? filters.tags.filter((t) => t !== tag) : [...filters.tags, tag] });

  return (
    <search className="mb-8 block space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3" />
          <input
            ref={searchRef}
            type="search"
            value={filters.q}
            onChange={(e) => onChange({ q: e.target.value })}
            onKeyDown={(e) => {
              if (e.key !== "Escape") return;
              if (filters.q) onChange({ q: "" });
              else e.currentTarget.blur();
            }}
            placeholder="Search tasks, tags, dates  ( / )"
            aria-label="Search tasks"
            className="field pl-9!"
          />
        </div>
        <div role="group" aria-label="Status" className="flex rounded-full border-2 border-edge bg-surface p-0.5 shadow-hard-sm">
          {STATUSES.map((s) => (
            <button key={s} type="button" aria-pressed={filters.status === s} onClick={() => onChange({ status: s })} className="relative flex-1 cursor-pointer rounded-full px-4 py-1 text-sm font-semibold capitalize">
              {filters.status === s && <motion.span layoutId="status-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
              <span className={`relative ${filters.status === s ? "text-paper" : "text-ink-2"}`}>{s}</span>
            </button>
          ))}
        </div>
      </div>

      <div role="group" aria-label="Time frame" className="flex flex-wrap gap-2">
        {RANGES.map((r) => (
          <button key={r.id} type="button" aria-pressed={filters.range === r.id} onClick={() => onChange({ range: r.id })} className={chip(filters.range === r.id)}>
            {r.label}
          </button>
        ))}
      </div>

      <AnimatePresence initial={false}>
        {filters.range === "custom" && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="grid gap-3 px-1 py-1 sm:grid-cols-2">
              {(["from", "to"] as const).map((key) => (
                <label key={key} className="flex items-center gap-2 font-mono text-xs font-semibold tracking-widest text-ink-2 uppercase">
                  <span className="w-10">{key}</span>
                  <input type="datetime-local" value={filters[key]} onChange={(e) => onChange({ [key]: e.target.value })} className="field text-sm!" />
                </label>
              ))}
            </div>
            {filters.from && filters.to && filters.from > filters.to && (
              <p role="alert" className="text-sm text-accent-ink">“From” is later than “to”, so nothing can match.</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {allTags.length > 0 && (
        <div role="group" aria-label="Tags" className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-semibold tracking-widest text-ink-3">{"// TAGS"}</span>
          <AnimatePresence initial={false}>
            {allTags.map((tag) => {
              const active = filters.tags.includes(tag);
              return (
                <motion.button key={tag} layout initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }} type="button" aria-pressed={active} onClick={() => toggleTag(tag)} className={chip(active)}>
                  <TagDot tag={tag} />
                  {tag}
                </motion.button>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {hasActiveFilters(filters) && (
        <button type="button" onClick={onClear} className="cursor-pointer text-sm font-semibold text-accent-ink underline underline-offset-4">
          Clear filters
        </button>
      )}
    </search>
  );
}
