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
  `inline-flex shrink-0 cursor-pointer items-center h-8 gap-2 rounded-lg border-2 px-3 text-sm font-medium transition-colors ${
    active ? "border-edge bg-accent text-white shadow-hard-sm" : "border-line bg-surface text-ink-2 hover:border-edge hover:text-ink"
  }`;

export function FilterBar({ filters, tags, searchRef, onChange, onClear }: Props) {
  // Typing narrows the chips; selected ones always stay, even if the tag is gone.
  const query = filters.q.trim().toLowerCase();
  const shown = [...new Set([...tags, ...filters.tags])].filter(
    (tag) => filters.tags.includes(tag) || tag.includes(query),
  );

  const toggleTag = (tag: string) => {
    if (filters.tags.includes(tag)) onChange({ tags: filters.tags.filter((t) => t !== tag) });
    // Typed text that was naming this tag is replaced by the selection.
    else onChange({ tags: [...filters.tags, tag], ...(query && tag.includes(query) ? { q: "" } : {}) });
  };

  return (
    <search className="mb-8 block space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="min-w-0 flex-1 rounded-[10px] border-2 border-edge bg-surface has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-accent">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-3" />
            <input
              ref={searchRef}
              type="search"
              value={filters.q}
              onChange={(e) => onChange({ q: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === "Backspace" && !filters.q && filters.tags.length) {
                  onChange({ tags: filters.tags.slice(0, -1) });
                }
                if (e.key !== "Escape") return;
                if (filters.q) onChange({ q: "" });
                else e.currentTarget.blur();
              }}
              placeholder="Search tasks, tags, dates"
              aria-label="Search tasks"
              className="peer h-10 w-full bg-transparent pr-10 pl-9 text-base outline-none! placeholder:text-ink-3"
            />
            {!filters.q && (
              <kbd aria-hidden className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded border border-line px-2 font-mono text-xs text-ink-3 peer-focus:hidden pointer-coarse:hidden">
                /
              </kbd>
            )}
          </div>
          {shown.length > 0 && (
            <div role="group" aria-label="Filter by tag" className="flex gap-2 overflow-x-auto border-t border-dashed border-line px-2.5 py-2 sm:flex-wrap">
              <AnimatePresence initial={false} mode="popLayout">
                {shown.map((tag) => {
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
        </div>
        <div role="group" aria-label="Status" className="flex h-11 rounded-[10px] border-2 border-edge bg-surface p-0.5 shadow-hard-sm shrink-0 sm:self-start">
          {STATUSES.map((s) => (
            <button key={s} type="button" aria-pressed={filters.status === s} onClick={() => onChange({ status: s })} className="relative flex-1 cursor-pointer rounded-md px-4 text-sm font-medium capitalize">
              {filters.status === s && <motion.span layoutId="status-pill" className="absolute inset-0 rounded-md bg-ink" />}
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
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            <div className="grid gap-3 px-1 py-1 sm:grid-cols-2">
              {(["from", "to"] as const).map((key) => (
                <label key={key} className="flex items-center gap-2 text-sm font-medium text-ink-2 capitalize">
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

      {hasActiveFilters(filters) && (
        <button type="button" onClick={onClear} className="cursor-pointer text-sm font-medium text-accent-ink underline underline-offset-4">
          Clear filters
        </button>
      )}
    </search>
  );
}
