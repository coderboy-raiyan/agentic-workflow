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

## Connecting your API

Tasks are stored in localStorage (`todo-app:v1`). The UI only talks to the
`TaskRepository` interface in `lib/tasks/repository.ts`.

1. Add `lib/tasks/api-repository.ts` implementing `list`, `create`, `update`
   and `remove` with `fetch`. Throw on a non-2xx response; the UI then shows an
   error and reloads the list.
2. Export it as `taskRepository` in `lib/tasks/index.ts`.

Ids and timestamps are created in the browser, so the API should accept them.
Existing localStorage tasks are not uploaded automatically.
