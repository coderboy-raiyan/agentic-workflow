import { useEffect, useRef } from 'react'
import ExpenseForm from './ExpenseForm.jsx'

export default function ExpenseDrawer({ expense, onClose, onSave, onDelete }) {
  const ref = useRef(null)

  useEffect(() => {
    const prev = document.activeElement
    ref.current?.querySelector('input, textarea, select')?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') return onClose()
      if (e.key !== 'Tab') return
      const f = [...ref.current.querySelectorAll('button, input, textarea, select, [href]')].filter((el) => !el.disabled)
      if (!f.length) return
      const first = f[0], last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); prev?.focus?.() }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-40">
      <div className="anim-fade absolute inset-0 bg-ink/30" onClick={onClose} />
      <aside
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={expense ? 'Edit expense' : 'Add expense'}
        className="anim-drawer absolute inset-y-0 right-0 flex w-full flex-col bg-paper shadow-xl sm:w-[420px]"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-base font-semibold">{expense ? 'Edit expense' : 'New expense'}</h2>
          <button onClick={onClose} aria-label="Close" className="text-xl leading-none text-ink-3 hover:text-ink">×</button>
        </div>
        <ExpenseForm expense={expense} onSave={onSave} onDelete={onDelete} onCancel={onClose} />
      </aside>
    </div>
  )
}
