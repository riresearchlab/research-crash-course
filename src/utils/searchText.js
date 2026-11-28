// Text helpers for search. They are kept apart from search.js so that pages can
// use them without downloading the search index first.

export const MINIMUM_LENGTH = 2

// Invisible characters that Bangla keyboards sometimes insert.
const INVISIBLE = /[\u200B-\u200D\uFEFF]/g

// A word is a run of letters, vowel signs, numbers or "_".
const WORD = /([\p{L}\p{M}\p{N}_]+)/u

/** The same Bangla letters can be typed in more than one way; this makes them equal. */
export const clean = (text) => String(text).normalize('NFC').replace(INVISIBLE, '')

export const normalise = (text = '') => clean(text).toLowerCase()

/** Every word of a text, in order, in lower case. */
export const allWords = (text = '') => normalise(text).match(new RegExp(WORD, 'gu')) ?? []

/**
 * The words of a query that are worth searching for. A single letter (as in
 * "c++" or the "h" of "h-index") would match almost everything, so it is left out.
 */
export const queryWords = (query) => allWords(query).filter((word) => word.length >= MINIMUM_LENGTH)

/**
 * Where a word should be marked. `marks.words` are marked completely; for
 * `marks.parts` only that piece of a longer word is marked.
 * Returns [start, end] inside the word, or null.
 */
function markedRange(word, marks) {
  const lower = word.toLowerCase()
  if (marks.words.includes(lower)) return [0, word.length]
  for (const part of marks.parts) {
    const at = lower.indexOf(part)
    // Very short pieces are only marked at the start of a word.
    if (at === 0 || (at > 0 && part.length > 2)) return [at, at + part.length]
  }
  return null
}

/** Splits a text into pieces: [{ text, mark: true or false }]. */
export function highlight(text, marks) {
  const pieces = []
  const add = (value, mark) => {
    if (!value) return
    const last = pieces.at(-1)
    if (last && last.mark === mark) last.text += value
    else pieces.push({ text: value, mark })
  }
  // After splitting, every second item (1, 3, 5 ...) is a word.
  clean(text)
    .split(new RegExp(WORD, 'gu'))
    .forEach((value, index) => {
      const range = index % 2 === 1 && markedRange(value, marks)
      if (!range) return add(value, false)
      add(value.slice(0, range[0]), false)
      add(value.slice(...range), true)
      add(value.slice(range[1]), false)
    })
  return pieces
}

/** A short piece of text around the first matching word, or "" if there is none. */
export function snippet(text, marks, length = 150) {
  if (!text) return ''
  const source = clean(text)
  const found = [...source.matchAll(new RegExp(WORD, 'gu'))].find((match) => markedRange(match[0], marks))
  if (!found) return ''
  let start = Math.max(0, found.index - 50)
  // Start and end at a space so that words are not cut in half.
  if (start > 0) {
    const space = source.indexOf(' ', start)
    if (space >= 0 && space < found.index) start = space + 1
  }
  let end = Math.min(source.length, start + length)
  if (end < source.length && source.lastIndexOf(' ', end) > found.index) end = source.lastIndexOf(' ', end)
  return `${start > 0 ? '… ' : ''}${source.slice(start, end)}${end < source.length ? ' …' : ''}`
}
