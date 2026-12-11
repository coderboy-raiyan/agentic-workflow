import { test } from "node:test";
import assert from "node:assert/strict";
import { applyFilters, EMPTY_FILTERS, type Filters } from "./filters.ts";
import { groupTasks } from "./grouping.ts";
import type { Task } from "./types.ts";

const now = new Date(2026, 11, 11, 12, 0); // Fri 11 Dec 2026, noon

const task = (id: string, due: Date, extra: Partial<Task> = {}): Task => ({
  id, title: id, notes: "", dueAt: due.toISOString(), tags: [], done: false,
  completedAt: null, createdAt: "2026-01-01", updatedAt: "2026-01-01", ...extra,
});

const tasks = [
  task("late", new Date(2026, 11, 10, 9), { tags: ["work"] }),
  task("lunch", new Date(2026, 11, 11, 13), { tags: ["home"], notes: "with Sam" }),
  task("report", new Date(2026, 11, 12, 10), { tags: ["work"] }),
  task("old", new Date(2026, 11, 1, 10), { done: true }),
];

const ids = (f: Partial<Filters>) => applyFilters(tasks, { ...EMPTY_FILTERS, ...f }, now).map((t) => t.id);

test("open tasks by default", () => assert.deepEqual(ids({}), ["late", "lunch", "report"]));
test("every search word must match", () => {
  assert.deepEqual(ids({ q: "sam lunch" }), ["lunch"]);
  assert.deepEqual(ids({ q: "sam report" }), []);
});
test("search matches the date", () => assert.deepEqual(ids({ q: "dec 12" }), ["report"]));
test("any selected tag matches", () => assert.deepEqual(ids({ tags: ["home", "work"] }), ["late", "lunch", "report"]));
test("presets", () => {
  assert.deepEqual(ids({ range: "overdue", status: "all" }), ["late"]);
  assert.deepEqual(ids({ range: "today" }), ["lunch"]);
  assert.deepEqual(ids({ range: "tomorrow" }), ["report"]);
});
test("custom range is inclusive and may be open ended", () => {
  assert.deepEqual(ids({ range: "custom", from: "2026-12-11T13:00", to: "2026-12-11T13:00" }), ["lunch"]);
  assert.deepEqual(ids({ range: "custom", from: "2026-12-12T00:00" }), ["report"]);
});
test("groups overdue first, then by day", () => {
  assert.deepEqual(groupTasks(applyFilters(tasks, EMPTY_FILTERS, now), now).map((g) => g.label), ["Overdue", "Today", "Tomorrow"]);
});
