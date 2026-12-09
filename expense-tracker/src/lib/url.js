// Update only the given query keys, leaving the rest alone.
export function setParams(obj) {
  const p = new URLSearchParams(window.location.search)
  for (const [k, v] of Object.entries(obj)) {
    if (v === '' || v == null) p.delete(k)
    else p.set(k, v)
  }
  const qs = p.toString()
  window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : ''))
}
export const getParams = () => new URLSearchParams(window.location.search)
