import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { formatBDT } from '../../lib/format.js'

function Tip({ active, payload }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  return (
    <div className="rounded-md border border-line bg-white px-3 py-2 text-sm shadow">
      <p className="text-xs text-ink-2">{p.label}</p>
      <p className="num font-semibold">{formatBDT(p.total)} · {Math.round(p.share * 100)}%</p>
    </div>
  )
}

export default function CategoryDonut({ data, total }) {
  return (
    <section aria-label="Spending by category">
      <h2 className="mb-4 text-sm font-semibold">By category</h2>
      <div className="relative mx-auto h-48 w-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="total" nameKey="label" innerRadius={58} outerRadius={90} paddingAngle={2} stroke="#faf8f5" strokeWidth={2} isAnimationActive={false}>
              {data.map((c) => <Cell key={c.id} fill={c.color} />)}
            </Pie>
            <Tooltip content={<Tip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs text-ink-3">Total</span>
          <span className="num text-sm font-semibold">{formatBDT(total)}</span>
        </div>
      </div>
      <ul className="mt-4 space-y-1.5 text-sm">
        {data.map((c) => (
          <li key={c.id} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />
            <span className="flex-1">{c.label}</span>
            <span className="num text-ink-2">{formatBDT(c.total)}</span>
            <span className="num w-10 text-right text-ink-3">{Math.round(c.share * 100)}%</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
