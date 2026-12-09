import { format, parseISO, isToday, isYesterday } from 'date-fns'

const num = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 0 })
const numFixed = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2, minimumFractionDigits: 2 })

export const formatBDT = (n, { fixed = false } = {}) =>
  '৳' + (fixed ? numFixed : num).format(n || 0)

export const formatBDTCompact = (n) =>
  '৳' + new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(n || 0)

export const toISO = (d) => format(d, 'yyyy-MM-dd')
export const todayISO = () => toISO(new Date())
export const monthKey = (iso) => iso.slice(0, 7)
export const formatMonth = (key, long = false) =>
  format(parseISO(key + '-01'), long ? 'MMMM yyyy' : "MMM ''yy")

export const formatDay = (iso) => {
  const d = parseISO(iso)
  const base = format(d, 'EEE, d MMM')
  if (isToday(d)) return `Today · ${base}`
  if (isYesterday(d)) return `Yesterday · ${base}`
  return format(d, 'EEE, d MMM yyyy')
}
export const formatShortDate = (iso) => format(parseISO(iso), 'd MMM yyyy')
