import { formatBDT } from '../../lib/format.js'

function Delta({ current, previous }) {
  if (!previous) return <span className="text-ink-3">No spending last month</span>
  const pct = Math.round(((current - previous) / previous) * 100)
  const up = pct > 0
  return (
    <span className={pct === 0 ? 'text-ink-3' : up ? 'text-danger' : 'text-accent'}>
      {up ? '▲' : pct < 0 ? '▼' : '='} {Math.abs(pct)}% vs last month
    </span>
  )
}

export default function KpiStrip({ total, count, months, mom }) {
  const item = 'px-0 py-4 sm:px-6 sm:first:pl-0'
  return (
    <section aria-label="Key figures" className="grid grid-cols-2 divide-line border-b border-ink sm:grid-cols-4 sm:divide-x [&>div]:border-t [&>div]:border-line sm:[&>div]:border-t-0">
      <div className={item}>
        <p className="text-xs font-medium text-ink-2">Total spent</p>
        <p className="num mt-1 text-3xl font-semibold tracking-tight">{formatBDT(total)}</p>
      </div>
      <div className={item}>
        <p className="text-xs font-medium text-ink-2">Average per month</p>
        <p className="num mt-1 text-3xl font-semibold tracking-tight">{formatBDT(Math.round(total / months))}</p>
        <p className="mt-1 text-xs text-ink-3">over {months} {months === 1 ? 'month' : 'months'}</p>
      </div>
      <div className={item}>
        <p className="text-xs font-medium text-ink-2">This month</p>
        <p className="num mt-1 text-3xl font-semibold tracking-tight">{formatBDT(mom.current)}</p>
        <p className="mt-1 text-xs"><Delta {...mom} /></p>
      </div>
      <div className={item}>
        <p className="text-xs font-medium text-ink-2">Expenses</p>
        <p className="num mt-1 text-3xl font-semibold tracking-tight">{count}</p>
        <p className="num mt-1 text-xs text-ink-3">avg {formatBDT(Math.round(total / count))} each</p>
      </div>
    </section>
  )
}
