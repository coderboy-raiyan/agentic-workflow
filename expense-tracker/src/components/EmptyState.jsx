export default function EmptyState({ onAdd, onSeed }) {
  return (
    <div className="mx-auto max-w-sm py-20 text-center">
      <p className="text-xl font-semibold tracking-tight">Nothing in the ledger yet.</p>
      <p className="mt-2 text-sm text-ink-2">Log the first thing you spent money on today. It takes ten seconds.</p>
      <div className="mt-6 flex flex-col items-center gap-3">
        <button onClick={onAdd} className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:bg-accent-dark">
          Add your first expense
        </button>
        <button onClick={onSeed} className="text-sm text-ink-3 underline-offset-4 hover:text-ink hover:underline">
          or look around with sample data
        </button>
      </div>
    </div>
  )
}
