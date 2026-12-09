import { formatBDT, formatShortDate } from '../lib/format.js'

export default function ExpenseRow({ expense, category, showDate, highlight, onEdit, onDelete }) {
  return (
    <li className={`group flex items-start gap-3 px-2 py-3 sm:px-3 ${highlight ? 'anim-flash' : ''}`}>
      <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: category?.color }} title={category?.label} />
      <button onClick={() => onEdit(expense)} className="min-w-0 flex-1 text-left" aria-label={`Edit ${expense.description || category?.label}`}>
        <span className="block truncate text-[15px] font-medium">{expense.description || category?.label}</span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-3">
          <span>{category?.label}</span>
          {showDate && <span>· {formatShortDate(expense.date)}</span>}
          {expense.tags.map((t) => (
            <span key={t} className="rounded bg-paper-2 px-1.5 py-0.5 text-ink-2">#{t}</span>
          ))}
        </span>
      </button>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <span className="num text-[15px] font-semibold">{formatBDT(expense.amount, { fixed: expense.amount % 1 !== 0 })}</span>
        <span className="flex gap-3 text-xs text-ink-3 sm:opacity-0 sm:transition-opacity sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
          <button onClick={() => onEdit(expense)} className="hover:text-ink">Edit</button>
          <button onClick={() => onDelete(expense)} className="hover:text-danger">Delete</button>
        </span>
      </div>
    </li>
  )
}
