import { formatBDT } from '../../lib/format.js'

export default function CategoryTable({ data, total, months }) {
  const th = 'pb-2 text-right text-xs font-medium text-ink-2'
  return (
    <section aria-label="Category breakdown">
      <h2 className="mb-3 text-sm font-semibold">Category breakdown</h2>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr className="border-b border-ink">
              <th className="pb-2 text-left text-xs font-medium text-ink-2">Category</th>
              <th className={th}>Total</th>
              <th className={th}>Avg / month</th>
              <th className={th}>Avg / expense</th>
              <th className={th}>Count</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {data.map((c) => (
              <tr key={c.id}>
                <td className="py-2.5"><span className="mr-2 inline-block h-2.5 w-2.5 rounded-full align-baseline" style={{ background: c.color }} />{c.label}</td>
                <td className="num py-2.5 text-right font-medium">{formatBDT(c.total)}</td>
                <td className="num py-2.5 text-right">{formatBDT(Math.round(c.avgPerMonth))}</td>
                <td className="num py-2.5 text-right">{formatBDT(Math.round(c.avgPerExpense))}</td>
                <td className="num py-2.5 text-right text-ink-2">{c.count}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-ink font-semibold">
              <td className="py-2.5">All</td>
              <td className="num py-2.5 text-right">{formatBDT(total)}</td>
              <td className="num py-2.5 text-right">{formatBDT(Math.round(total / months))}</td>
              <td className="py-2.5" /><td className="py-2.5" />
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  )
}
