import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Run an async function and track loading / error / data.
 * `deps` re-run it; `reload()` runs it again on demand.
 */
export function useAsync(fn, deps = []) {
  const [state, setState] = useState({ loading: true, error: null, data: undefined })
  const latest = useRef(0)
  const run = useCallback(() => {
    const id = ++latest.current
    setState((s) => ({ ...s, loading: true, error: null }))
    return Promise.resolve()
      .then(fn)
      .then(
        (data) => id === latest.current && setState({ loading: false, error: null, data }),
        (error) => id === latest.current && setState({ loading: false, error, data: undefined }),
      )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  useEffect(() => {
    run()
  }, [run])
  return { ...state, reload: run, setData: (data) => setState((s) => ({ ...s, data })) }
}
