import { useEffect, useState } from 'react'

/**
 * Runs an async loader and returns { loading, data, error }.
 * It loads again whenever `key` changes.
 */
export function useLoad(key, loader) {
  const [result, setResult] = useState({ key: null })

  useEffect(() => {
    let active = true // ignore answers that arrive after the reader moved on
    loader(key).then(
      (data) => active && setResult({ key, data }),
      (error) => active && setResult({ key, error }),
    )
    return () => {
      active = false
    }
  }, [key, loader])

  return result.key === key ? { loading: false, ...result } : { loading: true }
}
