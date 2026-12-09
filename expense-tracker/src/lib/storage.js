import { DEFAULT_CATEGORIES } from './categories.js'

// The only module that touches localStorage — swap for an API client later.
const KEY = 'expense-tracker:v1'

export function loadData() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const d = JSON.parse(raw)
      return {
        expenses: Array.isArray(d.expenses) ? d.expenses : [],
        categories: d.categories?.length ? d.categories : DEFAULT_CATEGORIES,
        lastCategory: d.lastCategory || 'food',
      }
    }
  } catch { /* corrupted data: start fresh */ }
  return { expenses: [], categories: DEFAULT_CATEGORIES, lastCategory: 'food' }
}

export function saveData({ expenses, categories, lastCategory }) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ version: 1, expenses, categories, lastCategory }))
  } catch { /* storage full or blocked */ }
}
