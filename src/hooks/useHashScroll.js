import { useEffect } from 'react'
import { useLocation } from 'react-router'

/** Jumps to "#id" after a lazily downloaded list appears (for search results). */
export function useHashScroll() {
  const { hash } = useLocation()

  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
  }, [hash])
}
