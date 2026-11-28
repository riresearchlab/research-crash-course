// How alike two words are. Used by search.js.

const BANGLA = /[\u0980-\u09FF]/

// Common Bangla endings, longest first: "গবেষণার" and "গবেষণা" are the same word.
const BANGLA_ENDINGS = ['গুলোর', 'গুলো', 'গুলি', 'দেরকে', 'সমূহ', 'দের', 'টির', 'ের', 'টি', 'টা', 'তে', 'কে', 'রা', 'র']
  .map((ending) => ending.normalize('NFC'))

/** The base of a word, so that "citing", "cited" and "cites" are the same. */
export function stem(word) {
  if (BANGLA.test(word)) {
    const ending = BANGLA_ENDINGS.find((item) => word.endsWith(item) && word.length - item.length >= 3)
    return ending ? word.slice(0, -ending.length) : word
  }
  // "stats" is short for statistics, not a form of "state".
  if (word.length < 4 || !/^[a-z]+$/.test(word) || word === 'stats') return word
  return word
    .replace(/ies$/, 'y') // studies -> study
    .replace(/(ss|ch|sh|x)es$/, '$1') // classes -> class
    .replace(/([^s])s$/, '$1') // papers -> paper
    .replace(/(.{3,})(ing|ed)$/, '$1') // citing -> cit
    .replace(/(.{3,})e$/, '$1') // cite -> cit
    .replace(/([^aeiouls])\1$/, '$1') // plann -> plan
}

/** Bangla letters that sound alike are often swapped when typing. */
export function soundAlike(word) {
  if (!BANGLA.test(word)) return word
  return word
    .replace(/ী/g, 'ি')
    .replace(/ূ/g, 'ু')
    .replace(/ণ/g, 'ন')
    .replace(/[শষ]/g, 'স')
    .replace(/ঁ/g, '')
}

/**
 * The number of typing mistakes between two words: a missing, extra or wrong
 * letter, or two letters swapped. Stops early and returns limit + 1 when there
 * are more than `limit`.
 */
export function mistakes(a, b, limit) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1
  let beforeLast = []
  let last = Array.from({ length: b.length + 1 }, (_, index) => index)
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i]
    let smallest = i
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      let value = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        value = Math.min(value, beforeLast[j - 2] + 1) // swapped letters
      }
      row[j] = value
      smallest = Math.min(smallest, value)
    }
    if (smallest > limit) return limit + 1
    beforeLast = last
    last = row
  }
  return last[b.length]
}

/** Short words must be typed correctly; longer ones may have 1 or 2 mistakes. */
const allowedMistakes = (word) => (word.length < 4 ? 0 : word.length < 8 ? 1 : 2)

/**
 * Compares the typed word with every word of the course.
 * `vocabulary` is a list of { word, stem, sound }.
 * Returns [{ word, score (0 to 1), kind }] where kind is:
 *   exact    the same word
 *   form     another form of it (paper, papers)
 *   partial  the typed letters are the start or the middle of the word
 *   similar  a different spelling, probably a typing mistake
 */
export function matchingWords(typed, vocabulary) {
  const base = stem(typed)
  const sound = soundAlike(typed)
  const exists = vocabulary.some((item) => item.word === typed)
  const found = []

  for (const item of vocabulary) {
    const { word } = item
    const share = typed.length / word.length // a longer share is a closer match
    if (word === typed) found.push({ word, score: 1, kind: 'exact' })
    else if (item.stem === base) {
      // A simple plural is almost the same word.
      const plural = word === `${typed}s` || typed === `${word}s`
      found.push({ word, score: plural ? 0.98 : 0.85, kind: 'form' })
    }
    // Two letters such as "cv" or "ai" only match longer words if they are not a word themselves.
    else if (word.startsWith(typed) && (typed.length > 2 || !exists)) {
      found.push({ word, score: 0.5 + 0.25 * share, kind: 'partial' })
    }
    // Three letters such as "rag" should not match "storage" if "rag" is a word.
    else if (typed.length > 2 && !(typed.length === 3 && exists) && word.includes(typed)) {
      found.push({ word, score: 0.3 + 0.2 * share, kind: 'partial' })
    } else if (item.sound === sound) found.push({ word, score: 0.75, kind: 'similar' })
  }

  // Look for typing mistakes only when nothing above matched.
  const limit = allowedMistakes(typed)
  if (found.length > 0 || limit === 0 || /\d/.test(typed)) return found

  let fewest = limit + 1
  const near = []
  for (const item of vocabulary) {
    const { word } = item
    // In short words the first letter is rarely wrong.
    if (typed.length < 6 && word[0] !== typed[0] && word[0] !== typed[1]) continue
    const count = mistakes(typed, word, limit)
    if (count <= limit) near.push({ word, count })
    // A mistake in an unfinished word: "plagar" is close to the start of "plagiarism".
    else if (typed.length > 5 && word.length > typed.length) {
      const start = [-1, 0, 1].some((extra) => mistakes(typed, word.slice(0, typed.length + extra), 1) <= 1)
      if (start) near.push({ word, count: limit + 1 })
    }
    if (near.length > 0) fewest = Math.min(fewest, near.at(-1).count)
  }
  // Keep only the closest words: "refrence" means "reference", not "preference".
  return near
    .filter((item) => item.count === fewest)
    .map(({ word, count }) => ({ word, score: count > limit ? 0.2 : 0.55 - 0.15 * count, kind: 'similar' }))
}
