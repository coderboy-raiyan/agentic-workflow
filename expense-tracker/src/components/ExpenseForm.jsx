import { useState } from 'react'
import TagInput from './TagInput.jsx'
import { useExpenses } from '../state/ExpensesContext.jsx'
import { todayISO } from '../lib/format.js'

const input = 'w-full rounded-md border bg-white px-3 py-2 text-sm outline-none focus:border-accent'

export default function ExpenseForm({ expense, onSave, onDelete, onCancel }) {
  const { categories, lastCategory, expenses } = useExpenses()
  const isEdit = !!expense
  const [date, setDate] = useState(expense?.date || todayISO())
  const [amount, setAmount] = useState(expense ? String(expense.amount) : '')
  const [category, setCategory] = useState(expense?.category || lastCategory)
  const [tags, setTags] = useState(expense?.tags || [])
  const [description, setDescription] = useState(expense?.description || '')
  const [errors, setErrors] = useState({})

  const submit = (e) => {
    e.preventDefault()
    const errs = {}
    const n = Number(amount)
    if (!date) errs.date = 'Pick a date.'
    if (!amount || !(n > 0)) errs.amount = 'Enter an amount greater than 0.'
    if (!category) errs.category = 'Choose a category.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    const now = Date.now()
    onSave(
      {
        id: expense?.id || crypto.randomUUID(),
        date, category,
        amount: Math.round(n * 100) / 100,
        tags,
        description: description.trim(),
        createdAt: expense?.createdAt || now,
        updatedAt: now,
      },
      isEdit,
    )
  }

  const allTags = [...new Set(expenses.flatMap((x) => x.tags))]

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-ink-2">Amount</span>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink-3">৳</span>
              <input
                type="number" step="0.01" min="0" inputMode="decimal" value={amount}
                onChange={(e) => setAmount(e.target.value)} placeholder="0"
                aria-invalid={!!errors.amount}
                className={`${input} num pl-7 ${errors.amount ? 'border-danger' : 'border-line'}`}
              />
            </div>
            {errors.amount && <span className="mt-1 block text-xs text-danger">{errors.amount}</span>}
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-ink-2">Date</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={`${input} ${errors.date ? 'border-danger' : 'border-line'}`} />
            {errors.date && <span className="mt-1 block text-xs text-danger">{errors.date}</span>}
          </label>
        </div>

        <fieldset>
          <legend className="mb-1.5 text-xs font-medium text-ink-2">Category</legend>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((c) => (
              <button
                type="button" key={c.id} onClick={() => setCategory(c.id)} aria-pressed={category === c.id}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors ${
                  category === c.id ? 'border-ink bg-ink text-paper' : 'border-line bg-white text-ink-2 hover:border-ink-3'
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ background: c.color }} />
                {c.label}
              </button>
            ))}
          </div>
          {errors.category && <span className="mt-1 block text-xs text-danger">{errors.category}</span>}
        </fieldset>

        <TagInput tags={tags} onChange={setTags} suggestions={allTags} />

        <label className="block">
          <span className="mb-1 flex justify-between text-xs font-medium text-ink-2">
            Description <span className="num font-normal text-ink-3">{description.length}/200</span>
          </span>
          <textarea
            rows={3} maxLength={200} value={description} onChange={(e) => setDescription(e.target.value)}
            placeholder="What was it for?" className={`${input} resize-none border-line`}
          />
        </label>
      </div>

      <div className="flex items-center gap-3 border-t border-line px-5 py-4">
        <button type="submit" className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark">
          {isEdit ? 'Save changes' : 'Add expense'}
        </button>
        <button type="button" onClick={onCancel} className="text-sm text-ink-2 hover:text-ink">Cancel</button>
        {isEdit && (
          <button type="button" onClick={() => onDelete(expense)} className="ml-auto text-sm text-danger hover:underline">Delete</button>
        )}
      </div>
    </form>
  )
}
