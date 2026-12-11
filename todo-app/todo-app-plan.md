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
