/**
 * A plain-text citation for a verified research entry:
 *   A. Author, B. Author. "Title." Venue, 2020. https://...
 * Journals and conferences have their own styles, so readers should adjust it.
 */
export function citationText(entry) {
  const link = entry.doi ? `https://doi.org/${entry.doi}` : entry.url
  const authors = entry.authors.join(', ').replace(/\.$/, '')
  // Leave the year out when the venue already shows it, as in "EMNLP 2020" or "OSDI '04".
  const shortYear = String(entry.year).slice(-2)
  const yearInVenue = new RegExp(`\\b${entry.year}\\b(?!-)|'${shortYear}\\b`).test(entry.venue)
  const where = [entry.venue, yearInVenue ? '' : entry.year].filter(Boolean).join(', ')
  return [`${authors}.`, `"${entry.title}."`, `${where}.`, link].filter(Boolean).join(' ')
}
