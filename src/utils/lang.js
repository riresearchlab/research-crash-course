import { readStorage, writeStorage } from './storage.js'

export const LANGUAGES = ['en', 'bn']
export const DEFAULT_LANGUAGE = 'en'
const STORAGE_KEY = 'rcc-language'

export const isLanguage = (value) => LANGUAGES.includes(value)

/** The language the reader chose last time, or English. */
export function preferredLanguage() {
  const saved = readStorage(STORAGE_KEY)
  return isLanguage(saved) ? saved : DEFAULT_LANGUAGE
}

export const rememberLanguage = (lang) => writeStorage(STORAGE_KEY, lang)

/** "/bn/roadmap" -> "bn". Unknown paths use the remembered language. */
export function languageFromPath(pathname) {
  const first = pathname.split('/')[1]
  return isLanguage(first) ? first : preferredLanguage()
}

/** The same page in another language: "/en/roadmap" -> "/bn/roadmap". */
export function pathInLanguage(pathname, lang) {
  const parts = pathname.split('/')
  if (isLanguage(parts[1])) parts[1] = lang
  else return `/${lang}`
  return parts.join('/')
}

/**
 * Reads a bilingual field { en, bn }.
 * isFallback is true when Bangla was wanted but only English exists.
 */
export function pickText(value, lang) {
  if (!value) return { text: '', isFallback: false }
  if (value[lang]) return { text: value[lang], isFallback: false }
  return { text: value.en || '', isFallback: lang !== 'en' && Boolean(value.en) }
}

const localeFor = (lang) => (lang === 'bn' ? 'bn-BD' : 'en-GB')

/** Shows Bangla digits on Bangla pages. */
export const formatNumber = (number, lang) =>
  new Intl.NumberFormat(localeFor(lang), { useGrouping: false }).format(number)

/** "2026-11-27" -> "27 November 2026" in the page language. */
export function formatDate(isoDate, lang) {
  const date = new Date(`${isoDate}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return isoDate
  return new Intl.DateTimeFormat(localeFor(lang), { dateStyle: 'long', timeZone: 'UTC' }).format(date)
}
