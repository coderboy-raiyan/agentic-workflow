import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatBDT, formatBDTCompact, formatMonth, todayISO, monthKey } from '../../lib/format.js'

function Tip({ active, payload }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  return (
    <div className="rounded-md border border-line bg-white px-3 py-2 text-sm shadow">
      <p className="text-xs text-ink-2">{formatMonth(p.key, true)}</p>
      <p className="num font-semibold">{formatBDT(p.total)}</p>
    </div>
  )
}

export default function MonthlyBarChart({ data }) {
  const current = monthKey(todayISO())
  const rows = data.map((d) => ({ ...d, label: formatMonth(d.key) }))
  return (
    <section aria-label="Spending per month">
      <h2 className="mb-4 text-sm font-semibold">Spending per month</h2>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
            <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: '#e4dfd6' }} tick={{ fontSize: 11, fill: '#5d5a54' }} interval="preserveStartEnd" />
            <YAxis tickLine={false} axisLine={false} width={44} tick={{ fontSize: 11, fill: '#8c8880' }} tickFormatter={formatBDTCompact} />
            <Tooltip content={<Tip />} cursor={{ fill: '#f2eee8' }} />
            <Bar dataKey="total" radius={[4, 4, 0, 0]} maxBarSize={36}>
              {rows.map((r) => <Cell key={r.key} fill={r.key === current ? '#1f6f50' : '#8fbfa9'} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="mt-2 text-xs text-ink-3">Current month in dark green. Empty months count as zero.</p>
    </section>
  )
}
