import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { DATA_EVENT } from '@/services/db'

/**
 * Minimal data-fetching hook for async services (React Query-like shape).
 * Automatically re-fetches when localStorage collections change, so dashboards
 * update live after a booking, check-in or cancellation.
 */
export function useQuery(fetcher, deps = [], { watch = ['*'], keepPrevious = false } = {}) {
  const [state, setState] = useState({ data: undefined, loading: true, error: null })
  const fetcherRef = useRef(fetcher)
  useLayoutEffect(() => {
    fetcherRef.current = fetcher
  })
  const hasData = useRef(false)
  const requestId = useRef(0)

  const run = useCallback(async ({ silent } = {}) => {
    const id = ++requestId.current
    if (!silent) setState((s) => ({ ...s, loading: true }))
    try {
      const data = await fetcherRef.current()
      if (id !== requestId.current) return // a newer request superseded this one
      hasData.current = true
      setState({ data, loading: false, error: null })
    } catch (error) {
      if (id !== requestId.current) return
      setState({ data: undefined, loading: false, error })
    }
  }, [])

  useEffect(() => {
    hasData.current = false
    // Fetching on dependency change is this hook's purpose; run() only sets state after awaiting.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    run()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  const watchKey = watch.join(',')
  useEffect(() => {
    const onChange = (e) => {
      const c = e.detail?.collection
      if (watchKey === '*' || c === '*' || watchKey.split(',').includes(c)) run({ silent: hasData.current })
    }
    window.addEventListener(DATA_EVENT, onChange)
    return () => window.removeEventListener(DATA_EVENT, onChange)
  }, [run, watchKey])

  // keepPrevious: show stale rows while re-fetching (e.g. search-as-you-type) instead of a skeleton
  const loading = keepPrevious ? state.loading && state.data === undefined : state.loading
  return { ...state, loading, reload: run }
}
