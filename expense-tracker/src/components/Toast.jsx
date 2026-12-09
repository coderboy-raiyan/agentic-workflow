import { useEffect } from 'react'

export default function Toast({ message, onUndo, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 5000)
    return () => clearTimeout(t)
  }, [onDone])
  return (
    <div role="status" className="anim-toast fixed bottom-5 left-4 z-50 flex items-center gap-4 rounded-md bg-ink px-4 py-3 text-sm text-paper shadow-lg sm:left-6">
      {message}
      <button onClick={onUndo} className="font-semibold text-[#9fd4b9] underline underline-offset-4">Undo</button>
    </div>
  )
}
