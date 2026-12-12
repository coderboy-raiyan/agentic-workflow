import { test } from "node:test";
import assert from "node:assert/strict";
import { taskChanges } from "./changes.ts";
import type { Task } from "./types.ts";

const task: Task = {
  id: "a", title: "Call", notes: "", dueAt: "2026-12-12T10:00:30.000Z", tags: ["work", "home"], done: false,
  completedAt: null, createdAt: "2026-01-01", updatedAt: "2026-01-01",
};
const same = { title: "Call", notes: "", dueAt: "2026-12-12T10:00:00.000Z", tags: ["home", "work"] };

test("tag order and seconds are not changes", () => assert.equal(taskChanges(task, same), null));

test("added and removed tags are listed", () =>
  assert.deepEqual(taskChanges(task, { ...same, tags: ["work", "fun"] }), {
    title: false, time: false, notes: false, reminder: false, added: ["fun"], removed: ["home"],
  }));

test("a new time or title is a change", () => {
  assert.equal(taskChanges(task, { ...same, dueAt: "2026-12-12T11:00:00.000Z" })?.time, true);
  assert.equal(taskChanges(task, { ...same, title: "Call Sam" })?.title, true);
  assert.equal(taskChanges(task, { ...same, remindBefore: null })?.reminder, true);
});
