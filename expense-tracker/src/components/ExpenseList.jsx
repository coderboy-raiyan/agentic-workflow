import { useMemo } from 'react'
import EmptyState from './EmptyState.jsx'
import ExpenseRow from './ExpenseRow.jsx'
import { formatBDT, formatDay } from '../lib/format.js'
import { sum } from '../lib/stats.js'

const SORTS = [['newest', 'Newest first'], ['oldest', 'Oldest first'], ['highest', 'Highest amount'], ['lowest', 'Lowest amount']]

export default function ExpenseList({ all, items, categories, sort, onSort, highlight, onEdit, onDelete, onAdd, onSeed, onClear }) {
  const catMap = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c])), [categories])
  const byDate = sort === 'newest' || sort === 'oldest'

  const groups = useMemo(() => {
    if (!byDate) return [{ date: null, items }]
    const g = []
    for (const e of items) {
      const last = g[g.length - 1]
      if (last && last.date === e.date) last.items.push(e)
      else g.push({ date: e.date, items: [e] })
    }
    return g
  }, [items, byDate])

  if (all.length === 0) return <EmptyState onAdd={onAdd} onSeed={onSeed} />

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ink pb-3">
        <div>
          <p className="num text-3xl font-semibold tracking-tight sm:text-4xl">{formatBDT(sum(items))}</p>
          <p className="mt-1 text-sm text-ink-2">
            across {items.length} {items.length === 1 ? 'expense' : 'expenses'}
            {items.length !== all.length && ` (of ${all.length})`}
          </p>
        </div>
        <label className="flex items-center gap-2 text-xs text-ink-3">
          Sort
          <select value={sort} onChange={(e) => onSort(e.target.value)} className="rounded-md border border-line bg-white px-2 py-1.5 text-sm text-ink">
            {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
      </div>

      {items.length === 0 ? (
        <div className="py-16 text-center">
          <p className="font-medium">No expenses match these filters.</p>
          <button onClick={onClear} className="mt-2 text-sm text-accent underline underline-offset-4">Clear filters</button>
        </div>
      ) : (
        groups.map((g) => (
          <section key={g.date || 'all'} className="mt-6">
            {g.date && (
              <div className="flex items-baseline justify-between border-b border-line px-2 pb-1.5 sm:px-3">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-ink-2">{formatDay(g.date)}</h2>
                <span className="num text-xs text-ink-3">{formatBDT(sum(g.items))}</span>
              </div>
            )}
            <ul className="divide-y divide-line">
              {g.items.map((e) => (
                <ExpenseRow key={e.id} expense={e} category={catMap[e.category]} showDate={!byDate} highlight={highlight === e.id} onEdit={onEdit} onDelete={onDelete} />
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  )
}
