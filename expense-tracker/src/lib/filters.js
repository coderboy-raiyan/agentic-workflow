import { format, parseISO } from 'date-fns'

export const EMPTY_FILTERS = { q: '', from: '', to: '', min: '', max: '', cats: [], sort: 'newest' }

export const hasActiveFilters = (f) =>
  !!(f.q || f.from || f.to || f.min !== '' || f.max !== '' || f.cats.length)

export function buildHaystack(e, catLabel) {
  const d = parseISO(e.date)
  return [
    e.description,
    catLabel,
    e.tags.join(' '),
    String(e.amount),
    new Intl.NumberFormat('en-IN').format(e.amount),
    e.date,
    format(d, 'd MMM yyyy'),
    format(d, 'MMMM EEEE'),
  ].join(' \n ').toLowerCase()
}

export function applyFilters(expenses, f, categories) {
  const labels = Object.fromEntries(categories.map((c) => [c.id, c.label]))
  const tokens = f.q.toLowerCase().split(/\s+/).filter(Boolean)
  const min = f.min === '' ? null : Number(f.min)
  const max = f.max === '' ? null : Number(f.max)

  const out = expenses.filter((e) => {
    if (f.from && e.date < f.from) return false
    if (f.to && e.date > f.to) return false
    if (min != null && e.amount < min) return false
    if (max != null && e.amount > max) return false
    if (f.cats.length && !f.cats.includes(e.category)) return false
    if (tokens.length) {
      const hay = buildHaystack(e, labels[e.category] || e.category)
      if (!tokens.every((t) => hay.includes(t))) return false
    }
    return true
  })

  const byDateDesc = (a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt
  const sorters = {
    newest: byDateDesc,
    oldest: (a, b) => -byDateDesc(a, b),
    highest: (a, b) => b.amount - a.amount,
    lowest: (a, b) => a.amount - b.amount,
  }
  return out.sort(sorters[f.sort] || byDateDesc)
}
