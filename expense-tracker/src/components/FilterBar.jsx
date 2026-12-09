import { useState } from 'react'
import { endOfYear, startOfMonth, startOfYear, subDays } from 'date-fns'
import { hasActiveFilters } from '../lib/filters.js'
import { toISO } from '../lib/format.js'

const field =
  'w-full rounded-md border border-line bg-white px-2.5 py-1.5 text-sm outline-none placeholder:text-ink-3 focus:border-accent'

function presets() {
  const t = new Date()
  return [
    ['This month', toISO(startOfMonth(t)), toISO(t)],
    ['Last 30 days', toISO(subDays(t, 29)), toISO(t)],
    ['This year', toISO(startOfYear(t)), toISO(t)],
  ]
}

export default function FilterBar({ filters, patch, clear, categories, searchRef }) {
  const [open, setOpen] = useState(false)
  const active = hasActiveFilters(filters)
  const count = [filters.from || filters.to, filters.min !== '' || filters.max !== '', filters.cats.length].filter(Boolean).length
  const toggleCat = (id) =>
    patch({ cats: filters.cats.includes(id) ? filters.cats.filter((c) => c !== id) : [...filters.cats, id] })

  return (
    <section className="py-5" aria-label="Filters">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            ref={searchRef}
            type="search"
            value={filters.q}
            onChange={(e) => patch({ q: e.target.value })}
            placeholder="Search description, tags, category, amount, date…"
            aria-label="Search expenses"
            className={`${field} py-2 pr-8`}
          />
          {!filters.q && (
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-line px-1.5 text-[11px] text-ink-3 sm:block">/</kbd>
          )}
        </div>
        <button
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="rounded-md border border-line bg-white px-3 py-2 text-sm font-medium sm:hidden"
        >
          Filters{count ? ` (${count})` : ''}
        </button>
      </div>

      <div className={`${open ? 'block' : 'hidden'} mt-4 space-y-4 sm:block`}>
        <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr]">
          <div>
            <div className="mb-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="text-xs font-medium text-ink-2">Date</span>
              {presets().map(([label, from, to]) => {
                const on = filters.from === from && filters.to === to
                return (
                  <button
                    key={label}
                    onClick={() => (on ? patch({ from: '', to: '' }) : patch({ from, to }))}
                    className={`text-xs underline-offset-4 hover:underline ${on ? 'font-semibold text-accent underline' : 'text-ink-3'}`}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
            <div className="flex items-center gap-2">
              <input type="date" aria-label="From date" value={filters.from} max={filters.to || undefined} onChange={(e) => patch({ from: e.target.value })} className={field} />
              <span className="text-ink-3">→</span>
              <input type="date" aria-label="To date" value={filters.to} min={filters.from || undefined} onChange={(e) => patch({ to: e.target.value })} className={field} />
            </div>
          </div>
          <div>
            <span className="mb-1.5 block text-xs font-medium text-ink-2">Amount (৳)</span>
            <div className="flex items-center gap-2">
              <input type="number" min="0" inputMode="decimal" placeholder="Min" aria-label="Minimum amount" value={filters.min} onChange={(e) => patch({ min: e.target.value })} className={`${field} num`} />
              <span className="text-ink-3">–</span>
              <input type="number" min="0" inputMode="decimal" placeholder="Max" aria-label="Maximum amount" value={filters.max} onChange={(e) => patch({ max: e.target.value })} className={`${field} num`} />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-medium text-ink-2">Category</span>
          {categories.map((c) => {
            const on = filters.cats.includes(c.id)
            return (
              <button
                key={c.id}
                onClick={() => toggleCat(c.id)}
                aria-pressed={on}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                  on ? 'border-ink bg-ink text-paper' : 'border-line bg-white text-ink-2 hover:border-ink-3'
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ background: c.color }} />
                {c.label}
              </button>
            )
          })}
          {active && (
            <button onClick={clear} className="ml-2 text-xs font-medium text-danger underline-offset-4 hover:underline">
              Clear filters
            </button>
          )}
        </div>
      </div>
    </section>
  )
}
