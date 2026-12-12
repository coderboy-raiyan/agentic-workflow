import { test } from "node:test";
import assert from "node:assert/strict";
import { dueReminders, reminderKey } from "./reminders.ts";
import type { Task } from "./types.ts";

const MIN = 60_000;
const now = new Date(2026, 11, 12, 12, 0).getTime();
const since = now - 60 * MIN;

const task = (id: string, dueIn: number, extra: Partial<Task> = {}): Task => ({
  id, title: id, notes: "", dueAt: new Date(now + dueIn * MIN).toISOString(), tags: [], done: false,
  completedAt: null, createdAt: "2026-01-01", updatedAt: "2026-01-01", ...extra,
});

const ids = (tasks: Task[], sent = new Set<string>()) => dueReminders(tasks, now, since, sent).map((t) => t.id);

test("alerts 5 minutes before unless the task says otherwise", () => {
  assert.deepEqual(ids([task("soon", 5), task("later", 6)]), ["soon"]);
  assert.deepEqual(ids([task("hour", 50, { remindBefore: 60 }), task("none", 0, { remindBefore: null })]), ["hour"]);
});

test("alerts once, and again after the time changes", () => {
  const sent = new Set([reminderKey(task("a", 3))]);
  assert.deepEqual(ids([task("a", 3)], sent), []);
  assert.deepEqual(ids([task("a", 4)], sent), ["a"]);
});

test("done tasks never alert", () => assert.deepEqual(ids([task("a", 0, { done: true })]), []));

test("missed alerts show for a day, but not for tasks past before alerts were on", () => {
  assert.deepEqual(ids([task("missed", -30), task("before", -90)]), ["missed"]);
  assert.deepEqual(dueReminders([task("old", -25 * 60)], now, 0, new Set()), []);
});
