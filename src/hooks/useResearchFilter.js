import { useState } from 'react'

/** Filters research entries by year and by "verified only". */
export function useResearchFilter(entries) {
  const [year, setYear] = useState('')
  const [verifiedOnly, setVerifiedOnly] = useState(false)
  const years = [...new Set(entries.map((entry) => entry.year).filter(Boolean))].sort((a, b) => b - a)
  const visible = entries.filter(
    (entry) => (!year || String(entry.year) === year) && (!verifiedOnly || entry.verified),
  )
  return { year, setYear, verifiedOnly, setVerifiedOnly, years, visible, total: entries.length }
}
