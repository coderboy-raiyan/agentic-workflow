const TABS = [['expenses', 'Expenses'], ['summary', 'Summary']]

export default function AppHeader({ view, onView, onAdd }) {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-5xl items-end justify-between gap-4 px-4 pt-6 sm:px-6">
        <div className="flex items-end gap-6 sm:gap-10">
          <h1 className="pb-3 text-lg font-semibold tracking-tight">Ledger</h1>
          <nav className="flex gap-5" aria-label="Views">
            {TABS.map(([id, label]) => (
              <button
                key={id}
                onClick={() => onView(id)}
                aria-current={view === id ? 'page' : undefined}
                className={`-mb-px border-b-2 pb-3 text-sm font-medium transition-colors ${
                  view === id ? 'border-ink text-ink' : 'border-transparent text-ink-3 hover:text-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>
        <button
          onClick={onAdd}
          className="mb-2.5 inline-flex items-center gap-2 rounded-md bg-accent px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-dark max-sm:fixed max-sm:bottom-5 max-sm:right-5 max-sm:z-20 max-sm:mb-0 max-sm:rounded-full max-sm:px-5 max-sm:py-3 max-sm:shadow-lg"
        >
          <span aria-hidden className="text-base leading-none">+</span> Add expense
          <kbd className="hidden rounded bg-white/20 px-1.5 text-[11px] font-normal sm:inline">N</kbd>
        </button>
      </div>
    </header>
  )
}
