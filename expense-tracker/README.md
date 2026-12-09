# Ledger — personal expense tracker

React 19 + Vite + Tailwind v4 + Recharts. Data lives in `localStorage` (see `src/lib/storage.js`, the only file to swap for an API).

```
npm install
npm run dev     # http://localhost:5173
npm run build
```

- **N** adds an expense, **/** focuses search, **Esc** closes the drawer.
- Filters and the active tab are kept in the URL query string.
- Search matches description, category, tags, amount and date text.
