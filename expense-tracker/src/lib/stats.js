import { differenceInCalendarMonths, parseISO, addMonths, format } from 'date-fns'
import { monthKey, todayISO } from './format.js'

export const sum = (xs) => xs.reduce((s, e) => s + e.amount, 0)

// Calendar months spanned by the filter range, or by the data when no range is set.
export function monthsSpanned(expenses, from, to) {
  if (!expenses.length && !(from && to)) return 1
  const dates = expenses.map((e) => e.date).sort()
  const start = from || dates[0]
  const end = to || dates[dates.length - 1]
  if (!start || !end) return 1
  return Math.max(1, differenceInCalendarMonths(parseISO(end), parseISO(start)) + 1)
}

export function byMonth(expenses, from, to, limit = 12) {
  if (!expenses.length) return []
  const dates = expenses.map((e) => e.date).sort()
  const start = parseISO(from || dates[0])
  const end = parseISO(to || dates[dates.length - 1])
  const totals = {}
  for (const e of expenses) totals[monthKey(e.date)] = (totals[monthKey(e.date)] || 0) + e.amount
  const out = []
  for (let d = new Date(start.getFullYear(), start.getMonth(), 1); d <= end; d = addMonths(d, 1)) {
    const key = format(d, 'yyyy-MM')
    out.push({ key, total: totals[key] || 0 })
  }
  return out.slice(-limit)
}

export function byCategory(expenses, categories, months) {
  const total = sum(expenses)
  return categories
    .map((c) => {
      const items = expenses.filter((e) => e.category === c.id)
      const t = sum(items)
      return {
        ...c,
        total: t,
        count: items.length,
        avgPerExpense: items.length ? t / items.length : 0,
        avgPerMonth: t / months,
        share: total ? t / total : 0,
      }
    })
    .filter((c) => c.count > 0)
    .sort((a, b) => b.total - a.total)
}

export function thisVsLastMonth(expenses) {
  const now = todayISO()
  const cur = monthKey(now)
  const prev = format(addMonths(parseISO(now), -1), 'yyyy-MM')
  const a = sum(expenses.filter((e) => monthKey(e.date) === cur))
  const b = sum(expenses.filter((e) => monthKey(e.date) === prev))
  return { current: a, previous: b }
}
