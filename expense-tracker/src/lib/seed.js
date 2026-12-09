import { addDays } from 'date-fns'
import { toISO } from './format.js'

const T = [
  ['food', 'Biryani with team', 450, ['lunch', 'office']],
  ['food', 'Groceries — rice, oil, eggs', 1850, ['groceries']],
  ['food', 'Tea and singara', 60, ['snack']],
  ['food', 'Dinner at Handi', 1320, ['dinner', 'family']],
  ['transport', 'Uber to Gulshan', 380, ['ride']],
  ['transport', 'Monthly bus pass', 1200, ['commute']],
  ['transport', 'CNG to airport', 650, ['travel']],
  ['bills', 'Electricity bill', 2340, ['utilities', 'monthly']],
  ['bills', 'Broadband', 1000, ['utilities', 'monthly']],
  ['bills', 'Mobile recharge', 500, ['monthly']],
  ['shopping', 'Running shoes', 4200, ['clothes', 'sports']],
  ['shopping', 'Phone case', 450, ['gadgets']],
  ['health', 'Pharmacy — antihistamine', 220, ['medicine']],
  ['health', 'Dentist checkup', 1500, ['doctor']],
  ['entertainment', 'Movie tickets', 800, ['cinema', 'friends']],
  ['entertainment', 'Streaming subscription', 450, ['monthly']],
  ['education', 'Online course', 3500, ['learning']],
  ['education', 'Notebooks and pens', 380, ['stationery']],
  ['other', 'Gift for Rafi', 1200, ['birthday']],
  ['other', 'Haircut', 300, ['grooming']],
]

export function makeSeed() {
  const now = Date.now()
  const today = new Date()
  let s = 7
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280)
  const out = []
  for (let i = 0; i < 44; i++) {
    const [category, description, base, tags] = T[Math.floor(rnd() * T.length)]
    const amount = Math.round(base * (0.8 + rnd() * 0.5))
    out.push({
      id: crypto.randomUUID(),
      date: toISO(addDays(today, -Math.floor(rnd() * 170))),
      category, amount, tags, description,
      createdAt: now + i, updatedAt: now + i,
    })
  }
  return out
}
