import { useState } from 'react'

const clean = (s) => s.trim().toLowerCase().replace(/^#/, '').replace(/\s+/g, '-')

export default function TagInput({ tags, onChange, suggestions }) {
  const [text, setText] = useState('')

  const add = (raw) => {
    const t = clean(raw)
    if (t && !tags.includes(t)) onChange([...tags, t])
    setText('')
  }

  const matches = suggestions
    .filter((s) => !tags.includes(s) && (!text || s.startsWith(clean(text))))
    .slice(0, 6)

  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-ink-2" htmlFor="tag-input">Tags</label>
      <div className="flex flex-wrap items-center gap-1.5 rounded-md border border-line bg-white px-2 py-1.5 focus-within:border-accent">
        {tags.map((t) => (
          <span key={t} className="inline-flex items-center gap-1 rounded bg-paper-2 px-1.5 py-0.5 text-xs text-ink-2">
            #{t}
            <button type="button" aria-label={`Remove tag ${t}`} onClick={() => onChange(tags.filter((x) => x !== t))} className="text-ink-3 hover:text-danger">×</button>
          </span>
        ))}
        <input
          id="tag-input" value={text} placeholder={tags.length ? '' : 'Type and press Enter'}
          onChange={(e) => (e.target.value.endsWith(',') ? add(e.target.value.slice(0, -1)) : setText(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); add(text) }
            else if (e.key === 'Backspace' && !text && tags.length) onChange(tags.slice(0, -1))
          }}
          onBlur={() => text && add(text)}
          className="min-w-24 flex-1 bg-transparent py-0.5 text-sm outline-none"
        />
      </div>
      {matches.length > 0 && (
        <div className="mt-1.5 flex flex-wrap gap-1.5 text-xs">
          <span className="text-ink-3">Recent:</span>
          {matches.map((s) => (
            <button type="button" key={s} onMouseDown={(e) => e.preventDefault()} onClick={() => add(s)} className="text-ink-2 underline-offset-4 hover:text-accent hover:underline">#{s}</button>
          ))}
        </div>
      )}
    </div>
  )
}
