# Todo app: Next.js, Tailwind and Motion

## Context
The user wants a todo app. Every task has a **title, one date and time, and tags**. The list can be filtered by text, by tags and by a time range (from → to). There is dark mode. For now the data lives in localStorage, and later it will move to the user's own API, so the storage layer must be easy to swap. The stack is Next.js, Tailwind CSS and `motion` for animations and modals. The look should not be generic AI-template UI.

Decisions so far: each task has **one date and time**; there is **one task list**, and tags do the grouping; the app goes in a **new `todo-app/` folder** beside `expense-tracker/`, following the same pattern. `expense-tracker/src/lib/storage.js` already keeps all localStorage access in one module, and `expense-tracker/src/lib/filters.js` holds the filtering as pure functions. We reuse both patterns, written in TypeScript with an async repository interface so the API version can drop in. We leave the modified `prompt.md` and the empty `index.html` untouched.

## Stack
- Scaffold: `npx create-next-app@latest todo-app --ts --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm`, then remove the starter boilerplate.
- Next.js App Router (latest), React 19, TypeScript, Tailwind v4
- `motion` (import from `motion/react`), `next-themes` (switches the theme without a flash), `date-fns`
- Fonts through `next/font`: **IBM Plex Sans** for the UI and **IBM Plex Mono** for times. Together they give a plain planner feel.
- Icons: about 8 small SVGs drawn by hand in `components/icons.tsx`, with no icon library

## Data model and storage (the API seam)
`lib/tasks/types.ts`
```ts
type Task = { id: string; title: string; notes: string; dueAt: string /* ISO */; tags: string[];
              done: boolean; completedAt: string | null; createdAt: string; updatedAt: string }
```
- `lib/tasks/repository.ts`: `interface TaskRepository { list(): Promise<Task[]>; create(input): Promise<Task>; update(id, patch): Promise<Task>; remove(id): Promise<void> }`. Every method is async, so moving to `fetch` later changes no UI code.
- `lib/tasks/local-repository.ts`: the only file that touches localStorage. The key is `todo-app:v1` and stores `{ version, tasks }`. It recovers from corrupted JSON or full storage by starting fresh (as in `expense-tracker/src/lib/storage.js`).
- `lib/tasks/index.ts`: exports the active repository. Moving to the API means adding `api-repository.ts` and changing this one line.
- `state/TasksProvider.tsx`: a client context that loads from the repository after the app mounts, which avoids hydration mismatches. It applies changes in the UI first, then saves them, and exposes `add / update / toggle / remove / restore` (restore powers undo). While loading it shows a skeleton list.

## Filtering
- `lib/tasks/filters.ts` is pure and has tests.
  - `q` matches the title, notes, tags, and the formatted date and time (for example "fri", "dec 12"). The query splits into words, and a task must match every word.
  - `tags` keeps tasks that have **any** selected tag.
  - `from` / `to` set the time range on `dueAt`, and either end can be left open.
  - `status` is `open | done | all`, with `open` as the default.
- `hooks/useFilters.ts` keeps the filter state in the URL search params, so a filtered view survives a reload and can be shared.
- The time range has presets: **Overdue, Today, Tomorrow, This week, Next 7 days**. **Custom** opens two date-time fields.
- `lib/tasks/grouping.ts` groups the filtered tasks by day: Overdue → Today → Tomorrow → "Sat 13 Dec" and so on. Within a day, tasks are sorted by time.

## UI and design direction (avoiding the generic AI look)
- **Layout**: one centered column (about 720px wide) that reads like a paper agenda. Each day has a sticky heading. Each row shows the time in a mono column on the left, then the checkbox, the title and small tag chips. There are no cards and no shadows; rows are separated by hairlines.
- **Palette**: warm off-white paper and warm ink in light mode. Dark mode uses warm near-black, not slate blue and not pure #000. There is **one** accent, a muted vermilion, used for the "now" line, overdue times and focus rings. Tag chips are neutral, each with a small dot from a palette of 6 muted colors. The color is picked from a hash of the tag name, so the same tag always gets the same color.
- **Excluded**: gradients, purple or indigo, glassmorphism, emoji, oversized `rounded-3xl` cards, "Welcome back 👋"-style copy, and illustrations in empty states.
- **Dark mode**: `next-themes` sets `data-theme`, and Tailwind v4 uses `@custom-variant dark (&:where([data-theme=dark] *))`. The colors are CSS variables in `@theme`. The toggle cycles System → Light → Dark.
- **Motion** (`MotionConfig reducedMotion="user"`):
  - The modal fades in its backdrop and the panel springs up with a slight scale. On mobile it becomes a bottom sheet. Focus is trapped and returns to the trigger, and Esc closes it.
  - The list uses `AnimatePresence` with `layout`. When a task is completed, its row eases away, and the remaining rows shift up together.
  - The checkbox draws its check mark with an SVG `pathLength` animation.
  - Filter chips and day groups enter and leave smoothly. The undo toast slides up from the bottom.
- **Keyboard**: `N` adds a task, `/` focuses search, `Ctrl/⌘+Enter` saves in the modal, and `Esc` closes it.
- **Delete** happens immediately and shows an **Undo** toast, with no confirmation dialog.

## Files (under `todo-app/`)
- `app/layout.tsx` (fonts, ThemeProvider, TasksProvider), `app/page.tsx`, `app/globals.css`
- `components/`: `AppHeader`, `ThemeToggle`, `FilterBar`, `TimeRangePicker`, `TagFilter`, `TaskList`, `DayGroup`, `TaskRow`, `Checkbox`, `Modal` (the base: portal, focus trap, motion), `TaskForm`, `TagInput` (Enter or comma adds a tag, Backspace removes one, existing tags are suggested), `UndoToast`, `EmptyState`, `icons.tsx`
- `lib/tasks/{types,repository,local-repository,index,filters,grouping,dates}.ts`
- `state/TasksProvider.tsx`, `hooks/useFilters.ts`, `hooks/useHotkeys.ts`
- `README.md`: how to run the app, and how to swap the repository for the API
- Root `.claude/launch.json`: add `{ "name": "todo-app", "runtimeExecutable": "npm", "runtimeArgs": ["--prefix","todo-app","run","dev","--","--port","3000"], "port": 3000 }`

## Verification
1. `npm --prefix todo-app run lint` and `npm --prefix todo-app run build` both pass.
2. Start the `todo-app` preview, then check in the browser pane:
   - Add, edit, complete and delete tasks, and confirm that Undo brings a deleted task back.
   - Reload the page and confirm the tasks are still there, with the `todo-app:v1` key in localStorage.
   - Test the text search, the tag filter and each time-range preset, plus a custom range. Confirm the URL params update, and that a reload keeps the filtered view.
   - Toggle dark mode, reload, and check for a flash of the wrong theme.
   - Check the console for hydration warnings or errors.
   - Resize to mobile width: the modal becomes a bottom sheet and the layout holds up.
3. Take screenshots of the light and dark modes as proof.
4. Do not commit until the user asks.

## Design direction from the reference video (replaces "UI and design direction" where they differ)
- Warm paper background with a faint square grid; near-black ink. Dark mode: warm near-black, same grid.
- One terracotta accent. Marker-style highlight behind key words in headings.
- Cards and buttons: 2px ink border, hard offset shadow (no blur). Pill buttons that press down.
- Panels have a slightly irregular, hand-drawn outline.
- Fonts: Space Grotesk (headings), IBM Plex Sans (body), JetBrains Mono (times and "// LABEL" eyebrows).
- Tag colors: terracotta, mustard, steel blue, sage, plum-brown, slate.

## Edit and delete tags (added 12 Dec 2026)
"Categories" in the request means tags.

### Behavior
- Clicking a tag **on a task** opens an "Edit tag" modal. Filter bar tags still filter with one click.
- **Rename** applies to every task, including done ones. Commas are stripped, and an empty name shows an error.
- **Renaming to an existing tag** merges the two. The modal warns first, and no task lists a tag twice.
- **Delete** asks for confirmation in the same modal, with a choice of where the tasks move (see the next section).
- **Undo** covers rename, merge and delete.
- A filter on the changed tag follows it to the new name or the chosen tag, and Undo restores it.

### Implementation
- `lib/tasks/tags.ts`: `OTHERS`, `replaceTag`, `retag` (tests in `tags.test.ts`).
- `state/TasksProvider.tsx`: `setTags` saves each task through the existing `TaskRepository.update`, so the future API needs no new endpoint.
- `components/TagForm.tsx` (modal contents) and `components/Label.tsx` (shared with `TaskForm`).
- `components/TaskRow.tsx`: tags are their own buttons, separate from the button that opens the task.
- `components/Agenda.tsx` and `UndoToast.tsx`: one undo value for deleted tasks and tag changes.

## Confirm a tag delete (added 12 Dec 2026)
This replaces the first rule, where deleted tags always moved to `others`.

### Behavior
- **Delete** in the tag modal opens a "Delete tag" step. Nothing changes until **Delete and move**.
- The step says how many tasks are affected and offers **Move tasks to**: every other tag, with `others` first and preselected, plus **New tag**.
- **New tag** shows a name field. An empty name, or the name being deleted, shows an error. A name that already exists is simply used.
- **Back** returns to editing. Esc, the close button and the backdrop cancel.
- The chosen tag replaces the deleted one on every task, including done ones. Other tags stay, with no duplicates.
- **`others` is a default tag.** It exists even when no task uses it, shows in the filter bar, task form and move list, and can't be deleted. Renaming it moves its tasks to the new name, and `others` stays.

### Implementation
- `lib/tasks/tags.ts`: `listTags` and `moveTargets`, with tests.
- `components/TagDelete.tsx`: the confirm step, using native radio buttons.
- `components/TagForm.tsx`: Delete only opens the step.
- `components/Agenda.tsx`: tracks which step is showing.
- `components/TagInput.tsx`: keeps `others` among the six suggestions.

### Checked
14 tests, lint and build pass, including the New tag choice and its errors. In the browser: confirm, Back and Esc, moving to `others` and to another tag, Undo, an active filter, keyboard use, phone width, and no console errors.

## Confirm before saving edits (added 12 Dec 2026)

### Behavior
- **Renaming or merging a tag** shows how many tasks use it and asks to confirm or go back. The new name applies to all of them.
- **Saving an edited task** asks to confirm whenever something changed. Tags added and removed are listed, each with how many other tasks use it (those tasks are not changed).
- Saving with no changes just closes, and adding a new task does not ask.
- Back keeps what was typed. Esc and the close button discard the edit.

### Implementation
- `lib/tasks/changes.ts`: `taskChanges`, with tests. Tag order and seconds do not count as changes.
- `components/Confirm.tsx`: the shared confirm step, used by `TagForm` and `TaskForm`.

### Checked
17 tests, lint and build pass. In the browser: rename and task confirmations, Back, Esc, no-change save, new task, and no console errors.

## Tags in search, tag manager and task alerts (added 12 Dec 2026)

### Context
Three requests for `todo-app/`:
1. Put the tags inside the bottom of the search bar and remove the separate tag filter section.
2. Add an **Add tags** button next to **New task**. It opens a modal listing all tags, where they can be dragged, created, edited and deleted.
3. Alert the user about tasks, including in a phone browser.

Decisions from the user:
- Dragging **reorders** tags.
- Alerts default to **5 minutes before**, and the user can choose another time.
- **No server for now.**

**What "no server" means for alerts:** they are real system notifications, but the browser shows them only while Agenda is running. With the app closed, or paused by the phone, the alert arrives when the app is next opened. True push to a closed browser needs the future backend, and the app will say so honestly.

### 1. Search bar with tags inside
- One bordered box: the text field on top, then a dashed line and the tag chips. The "// TAGS" row goes away.
- Chips still filter with one click. They wrap on wide screens and scroll sideways on phones.
- Typing narrows the chips to matching tags; selected ones always stay visible. Clicking a chip that matches what you typed selects it and clears the text.
- Backspace in an empty field removes the last selected tag.
- File: `components/FilterBar.tsx`. The URL filter state does not change.

### 2. Tag manager
Today tags are only read off the tasks, so an unused tag or a custom order can't exist. Tags need their own saved list.

**Data**
- `lib/tasks/tag-repository.ts` (new): async `TagRepository { list(); save(tags) }` with a localStorage version under `todo-app:tags:v1`, exported from `lib/tasks/index.ts`. It is swappable for the API, like the tasks.
- `lib/tasks/tags.ts`: `listTags(saved, tasks)` returns the saved order, then any other tag in use, and always `others`.
- `state/TasksProvider.tsx`: holds the ordered list and saves it. Tags typed into a task are added to it. **A tag now stays until it is deleted**, even when no task uses it.
- The order applies in the search bar, the task form suggestions and the move list (where `others` stays first).

**Modal** (`components/TagManager.tsx`, new)
- A create field at the top. It reuses `cleanTagName` and shows an error for an empty or existing name.
- One row per tag: drag handle, color dot, name, number of tasks, edit and delete.
- Drag uses `Reorder` from `motion/react`, already installed. Only the handle drags, so phones can still scroll the list. With the handle focused, the up and down arrow keys move the tag, and the new position is announced.
- Edit and delete open the existing `TagForm` and `TagDelete` steps in the same modal, then return to the list. All confirmations stay.
- A tag with no tasks is renamed without a warning, and deleted after a simple confirm with no "Move tasks to" choice.
- `others` can be reordered but not deleted.
- Undo also restores the tag list and its order. While the modal is open, Undo shows inside it, because the toast would sit behind it.
- Clicking a tag on a task still opens its edit step directly.

`components/Agenda.tsx` gets the **Add tags** button and one state value for which tag step is open, replacing `editingTag` and `tagStep`.

### 3. Task alerts
**Choosing the time**
- `Task` and `TaskInput` get `remindBefore: number | null` (minutes). Tasks saved earlier without it count as 5.
- `TaskForm` gets a **Remind me** field: no alert, at the time, or 5, 10, 30 minutes, 1 hour or 1 day before. It is included in the "Save changes?" confirmation through `taskChanges`.

**Deciding when to alert** (`lib/tasks/reminders.ts`, new, pure, with tests)
- Alert once per task and time; changing the time allows a new alert. Done tasks never alert.
- If the app was closed or paused, missed alerts from the last 24 hours show when it opens again, as one summary if there are several.
- Turning alerts on does not alert for old overdue tasks.

**Showing them**
- `hooks/useReminders.ts` (new): checks every 15 seconds and whenever the page becomes visible again. Shown alerts are recorded in localStorage, with a Web Lock so two open tabs don't both alert.
- `public/sw.js` (new): a small service worker. Android only allows notifications through one. Clicking a notification focuses the app, or opens it, with that task open.
- If system notifications aren't available or allowed, the alert shows inside the app instead.

**Turning them on**
- A bell button in the header opens an **Alerts** modal (`components/AlertSettings.tsx`, new): on/off, a "Send a test" button, and a note that alerts need Agenda to be open. Permission is requested only when the user turns alerts on.
- The modal explains what to do if notifications are blocked, if the page isn't on HTTPS, or on iPhone, where Apple requires adding the app to the Home Screen first (iOS 16.4 or later).
- `app/manifest.ts` and PNG icons in `public/` make the app installable.

No new packages. `README.md` and `todo-app-plan.md` are updated, including how real push fits in once the backend exists.

### Verification
1. `npm test`, `npm run lint` and `npm run build` pass. New tests cover the tag order and list, the reminder rules (default, once only, rescheduled, missed, done) and the new field in `taskChanges`.
2. In the browser at port 3000, with temporary sample tasks:
   - **Search:** typing narrows the chips; select, clear with Backspace, reload.
   - **Tags:** create (also empty and duplicate names), drag, reorder by keyboard, rename, merge, delete with and without tasks, Undo, reload.
   - **Alerts:** a task due shortly alerts once, a rescheduled task alerts again, and a missed one shows on return. Check the denied and unsupported messages, and that a click opens the task. If the preview browser can't grant permission, the notification call is stubbed and reported as such.
   - 375px width (the header now has four controls), light and dark mode, keyboard, and the console.
3. **Not testable here:** a real phone. I will give short steps to check it. A phone needs an HTTPS address; the local network address over plain http will only show in-app alerts.
4. Remove the sample data. Do not commit until the user asks.

### Checked
24 tests, lint and build pass. In the browser: tag chips in search, the tag manager (create, errors, drag, arrow keys, rename, delete, Undo), in-app alerts (once, rescheduled, missed, Open), and 375px width. In headless Edge: the service worker registers, a system notification appears, `?task=` opens the task, and the click handler was run against stand-ins. Not checked: a real phone.

The **Add tags** button and its window were later renamed to **Manage tags**, since they also edit, delete and reorder.
