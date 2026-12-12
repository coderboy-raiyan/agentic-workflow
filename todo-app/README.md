# Agenda

A todo list where every task has a title, a date and time, and tags. Built with
Next.js, Tailwind CSS and Motion.

```
npm run dev     # http://localhost:3000
npm test        # filter and grouping logic
npm run lint
npm run build
```

Shortcuts: `N` new task, `/` search, `Ctrl/⌘ + Enter` save, `Esc` close.

Click a tag on a task to rename or delete it on every task. Renaming to an
existing tag merges the two. Deleting asks for confirmation and for the tag the
tasks should move to, which can be a new one. `others` is a default tag: it is preselected there and
cannot be deleted.

Renaming a tag and saving an edited task both ask for confirmation first.

**Manage tags** opens the list of all tags: create, edit, delete, and drag (or use
the arrow keys) to set their order. A tag stays until you delete it.

## Alerts

The bell turns task alerts on. A task alerts 5 minutes before its time unless
you pick something else under "Remind me". There is no push server yet, so
alerts arrive only while the app is open or in a background tab; missed ones
show when you return. Phones need the app on an https address, and iPhone also
needs it added to the Home Screen.

For alerts with the app closed, the backend has to store each browser's push
subscription and send a Web Push at the alert time. `public/sw.js` then needs a
`push` handler.

## Connecting your API

Tasks are stored in localStorage (`todo-app:v1`), tags in `todo-app:tags:v1`
through `TagRepository`, which the API can replace the same way. The UI only talks to the
`TaskRepository` interface in `lib/tasks/repository.ts`.

1. Add `lib/tasks/api-repository.ts` implementing `list`, `create`, `update`
   and `remove` with `fetch`. Throw on a non-2xx response; the UI then shows an
   error and reloads the list.
2. Export it as `taskRepository` in `lib/tasks/index.ts`.

Ids and timestamps are created in the browser, so the API should accept them.
Existing localStorage tasks are not uploaded automatically.
