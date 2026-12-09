import { useMemo } from 'react'
import EmptyState from '../EmptyState.jsx'
import KpiStrip from './KpiStrip.jsx'
import MonthlyBarChart from './MonthlyBarChart.jsx'
import CategoryDonut from './CategoryDonut.jsx'
import CategoryTable from './CategoryTable.jsx'
import { byCategory, byMonth, monthsSpanned, sum, thisVsLastMonth } from '../../lib/stats.js'

export default function SummaryView({ items, all, filters, categories, onAdd, onSeed }) {
  const s = useMemo(() => {
    const months = monthsSpanned(items, filters.from, filters.to)
    const total = sum(items)
    return {
      months,
      total,
      monthly: byMonth(items, filters.from, filters.to),
      cats: byCategory(items, categories, months),
      mom: thisVsLastMonth(items),
    }
  }, [items, filters.from, filters.to, categories])

  if (all.length === 0) return <EmptyState onAdd={onAdd} onSeed={onSeed} />
  if (items.length === 0) {
    return <p className="py-20 text-center text-sm text-ink-2">No expenses match the current filters, so there is nothing to summarise.</p>
  }

  return (
    <div className="space-y-10">
      <KpiStrip total={s.total} count={items.length} months={s.months} mom={s.mom} />
      <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <MonthlyBarChart data={s.monthly} />
        <CategoryDonut data={s.cats} total={s.total} />
      </div>
      <CategoryTable data={s.cats} total={s.total} months={s.months} />
    </div>
  )
}
