import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { useExpenses } from './state/ExpensesContext.jsx'
import { useFilters } from './hooks/useFilters.js'
import { applyFilters } from './lib/filters.js'
import { getParams, setParams } from './lib/url.js'
import AppHeader from './components/AppHeader.jsx'
import FilterBar from './components/FilterBar.jsx'
import ExpenseList from './components/ExpenseList.jsx'
import ExpenseDrawer from './components/ExpenseDrawer.jsx'
const SummaryView = lazy(() => import('./components/summary/SummaryView.jsx'))
import Toast from './components/Toast.jsx'

export default function App() {
  const { expenses, categories, dispatch } = useExpenses()
  const { filters, patch, clear } = useFilters()
  const [view, setView] = useState(() => (getParams().get('view') === 'summary' ? 'summary' : 'expenses'))
  const [drawer, setDrawer] = useState(null) // null | { expense?: Expense }
  const [toast, setToast] = useState(null)
  const [highlight, setHighlight] = useState(null)
  const searchRef = useRef(null)

  useEffect(() => setParams({ view: view === 'summary' ? 'summary' : '' }), [view])

  const filtered = useMemo(() => applyFilters(expenses, filters, categories), [expenses, filters, categories])

  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target.tagName
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'n' || e.key === 'N') { e.preventDefault(); setDrawer({}) }
      if (e.key === '/') { e.preventDefault(); setView('expenses'); searchRef.current?.focus() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const flash = (id) => { setHighlight(id); setTimeout(() => setHighlight(null), 1700) }

  const handleSave = (expense, isEdit) => {
    dispatch({ type: isEdit ? 'update' : 'add', expense })
    setDrawer(null)
    flash(expense.id)
  }

  const handleDelete = (expense) => {
    dispatch({ type: 'delete', id: expense.id })
    setDrawer(null)
    setToast({ key: Date.now(), message: 'Expense deleted', expense })
  }

  const handleUndo = () => {
    dispatch({ type: 'restore', expense: toast.expense })
    flash(toast.expense.id)
    setToast(null)
  }

  return (
    <div className="min-h-screen pb-24">
      <AppHeader view={view} onView={setView} onAdd={() => setDrawer({})} />
      <main className="mx-auto max-w-5xl px-4 sm:px-6">
        {expenses.length > 0 && (
          <FilterBar filters={filters} patch={patch} clear={clear} categories={categories} searchRef={searchRef} />
        )}
        {view === 'expenses' ? (
          <ExpenseList
            all={expenses}
            items={filtered}
            categories={categories}
            sort={filters.sort}
            onSort={(sort) => patch({ sort })}
            highlight={highlight}
            onEdit={(expense) => setDrawer({ expense })}
            onDelete={handleDelete}
            onAdd={() => setDrawer({})}
            onSeed={() => dispatch({ type: 'seed' })}
            onClear={clear}
          />
        ) : (
          <Suspense fallback={<p className="py-20 text-center text-sm text-ink-3">Loading charts…</p>}>
            <SummaryView items={filtered} all={expenses} filters={filters} categories={categories} onAdd={() => setDrawer({})} onSeed={() => dispatch({ type: 'seed' })} />
          </Suspense>
        )}
      </main>

      {drawer && (
        <ExpenseDrawer
          expense={drawer.expense}
          onClose={() => setDrawer(null)}
          onSave={handleSave}
          onDelete={handleDelete}
        />
      )}
      {toast && <Toast key={toast.key} message={toast.message} onUndo={handleUndo} onDone={() => setToast(null)} />}
    </div>
  )
}
