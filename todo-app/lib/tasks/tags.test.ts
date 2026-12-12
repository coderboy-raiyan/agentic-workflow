import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanTagName, listTags, moveItem, moveTargets, renameInList, normalizeTag, OTHERS, retag } from "./tags.ts";
import type { Task } from "./types.ts";

const task = (id: string, tags: string[]): Task => ({
  id, title: id, notes: "", dueAt: "2026-12-12T10:00:00.000Z", tags, done: false,
  completedAt: null, createdAt: "2026-01-01", updatedAt: "2026-01-01",
});

const tasks = [
  task("a", ["wrk", "urgent"]),
  task("b", ["wrk", "work"]),
  task("c", ["home"]),
];

test("rename keeps the position and leaves other tasks out", () =>
  assert.deepEqual(retag(tasks, "wrk", "office"), [
    { id: "a", tags: ["office", "urgent"] },
    { id: "b", tags: ["office", "work"] },
  ]));

test("renaming onto an existing tag merges without duplicates", () =>
  assert.deepEqual(retag(tasks, "wrk", "work")[1], { id: "b", tags: ["work"] }));

test("deleting replaces the tag with others, next to any other tags", () => {
  assert.deepEqual(retag(tasks, "wrk", OTHERS)[0], { id: "a", tags: ["others", "urgent"] });
  assert.deepEqual(retag([task("d", ["others", "wrk"])], "wrk", OTHERS), [{ id: "d", tags: ["others"] }]);
});

test("others is listed even when no task uses it", () => {
  assert.deepEqual(listTags([], []), ["others"]);
  assert.deepEqual(listTags([], tasks), ["home", "others", "urgent", "work", "wrk"]);
});

test("move targets put others first and drop the deleted tag", () =>
  assert.deepEqual(moveTargets(listTags([], tasks), "wrk"), ["others", "home", "urgent", "work"]));

test("tag names are tidied", () => assert.equal(normalizeTag("  # Deep   Work "), "deep work"));

test("a single tag name cannot hold commas", () => assert.equal(cleanTagName("Fun, Games,"), "fun games"));

test("the saved order wins and unused tags stay", () =>
  assert.deepEqual(listTags(["wrk", "spare", "others"], tasks), ["wrk", "spare", "others", "home", "urgent", "work"]));

test("renaming in the list keeps the place, and merging drops the old name", () => {
  assert.deepEqual(renameInList(["a", "b", "c"], "b", "d"), ["a", "d", "c"]);
  assert.deepEqual(renameInList(["a", "b", "c"], "a", "c"), ["b", "c"]);
});

test("moving a tag stops at the ends", () => {
  assert.deepEqual(moveItem(["a", "b", "c"], "c", -1), ["a", "c", "b"]);
  assert.deepEqual(moveItem(["a", "b", "c"], "a", -1), ["a", "b", "c"]);
});
