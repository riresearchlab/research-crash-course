// What the search popup and the search page both show about the results.
import { snippet } from './searchText.js'
import { formatNumber } from './lang.js'

/** The first words of a text. */
const start = (text = '') => (text.length > 150 ? `${text.slice(0, text.lastIndexOf(' ', 150))} …` : text)

/**
 * A few words showing why this result matched: from the page language if
 * possible, otherwise from the other language, otherwise the summary, otherwise
 * the start of the text.
 */
export function preview({ document, marks }, lang) {
  for (const language of [lang, lang === 'en' ? 'bn' : 'en']) {
    const text = snippet(document.body[language], marks) || snippet(document.summary?.[language], marks)
    if (text) return { text, language }
  }
  for (const language of [lang, 'en']) {
    const text = document.summary?.[language] || start(document.body[language])
    if (text) return { text, language }
  }
  return { text: '', language: lang }
}

/** The lines above the results: how many there are, and why they may differ from the query. */
export function searchMessages({ found, shown, lang, t }) {
  if (found.results.length === 0) return [t('search.none')]
  const number = (value) => formatNumber(value, lang)
  const total = found.results.length
  const messages = [
    total > shown
      ? t('search.countLimited', { number: number(total), shown: number(shown) })
      : t('search.count', { number: number(total) }),
  ]
  if (found.similar.length > 0) {
    messages.push(t('search.similar', { words: found.similar.join(', ') }))
  }
  if (found.partial) messages.push(t('search.partial'))
  return messages
}
