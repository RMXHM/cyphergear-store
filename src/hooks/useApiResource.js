import { useEffect, useState } from 'react'

/**
 * Small loading/error/refetch helper for API-backed pages.
 * `loader` is called on mount and whenever `deps` or the reload key change.
 */
export function useApiResource(loader, deps = []) {
  const [state, setState] = useState({
    data: null,
    loading: true,
    error: null,
  })
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    setState({ data: null, loading: true, error: null })

    Promise.resolve()
      .then(loader)
      .then((data) => {
        if (active) setState({ data, loading: false, error: null })
      })
      .catch((error) => {
        if (active) setState({ data: null, loading: false, error })
      })

    return () => {
      active = false
    }
    // The caller owns the dependency list; `loader` is intentionally not included.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadKey])

  return {
    ...state,
    reload: () => setReloadKey((key) => key + 1),
  }
}
