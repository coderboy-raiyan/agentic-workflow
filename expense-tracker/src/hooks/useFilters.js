import { useCallback, useEffect, useState } from 'react'
import { EMPTY_FILTERS } from '../lib/filters.js'
import { getParams, setParams } from '../lib/url.js'

function fromUrl() {
  const p = getParams()
  return {
    q: p.get('q') || '',
    from: p.get('from') || '',
    to: p.get('to') || '',
    min: p.get('min') || '',
    max: p.get('max') || '',
    cats: (p.get('cat') || '').split(',').filter(Boolean),
    sort: p.get('sort') || 'newest',
  }
}

export function useFilters() {
  const [filters, setFilters] = useState(fromUrl)

  useEffect(() => {
    setParams({
      q: filters.q, from: filters.from, to: filters.to, min: filters.min, max: filters.max,
      cat: filters.cats.join(','), sort: filters.sort === 'newest' ? '' : filters.sort,
    })
  }, [filters])

  const patch = useCallback((p) => setFilters((f) => ({ ...f, ...p })), [])
  const clear = useCallback(() => setFilters((f) => ({ ...EMPTY_FILTERS, sort: f.sort })), [])
  return { filters, patch, clear }
}
