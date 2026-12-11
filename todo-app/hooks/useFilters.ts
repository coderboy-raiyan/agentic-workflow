"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import { EMPTY_FILTERS, RANGES, STATUSES, type Filters } from "@/lib/tasks/filters";

function parse(p: URLSearchParams): Filters {
  return {
    q: p.get("q") ?? "",
    tags: p.getAll("tag"),
    range: RANGES.find((r) => r.id === p.get("range"))?.id ?? "",
    from: p.get("from") ?? "",
    to: p.get("to") ?? "",
    status: STATUSES.find((s) => s === p.get("status")) ?? "open",
  };
}

function serialize(f: Filters) {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  f.tags.forEach((t) => p.append("tag", t));
  if (f.range) p.set("range", f.range);
  if (f.range === "custom") {
    if (f.from) p.set("from", f.from);
    if (f.to) p.set("to", f.to);
  }
  if (f.status !== "open") p.set("status", f.status);
  return p.toString();
}

/** Filter state lives in the URL, so a filtered view survives a reload. */
export function useFilters() {
  const params = useSearchParams();
  const filters = useMemo(() => parse(new URLSearchParams(params.toString())), [params]);

  const write = useCallback((next: Filters) => {
    const query = serialize(next);
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  }, []);

  const setFilters = useCallback(
    (patch: Partial<Filters>) => write({ ...parse(new URLSearchParams(window.location.search)), ...patch }),
    [write],
  );
  const clearFilters = useCallback(() => write(EMPTY_FILTERS), [write]);

  return { filters, setFilters, clearFilters };
}
