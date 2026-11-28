// Search that runs entirely in the browser. English and Bangla text are searched
// together, whatever the page language is. It finds:
//   - whole words and their other forms (paper, papers)
//   - parts of words ("tation" finds "citation")
//   - words with typing mistakes ("recieve" finds "receive")
//   - related words listed in src/data/search-words.json (cv, resume)
import documents from 'virtual:search-index'
import settings from '../data/search-words.json'
import { allWords, queryWords } from './searchText.js'
import { matchingWords, soundAlike, stem } from './searchMatch.js'

// A match in a title counts for much more than one in the text.
const WEIGHT = { title: 10, summary: 3, body: 1 }
const RELATED_SCORE = 0.55
// The word that a misspelt word probably meant counts for more than its relatives.
const CORRECTED_SCORE = 0.7
// Lessons are shown a little before short glossary definitions.
const KIND_BOOST = { section: 1.15, glossary: 0.95 }

const asPhrase = (words) => ` ${words.join(' ')} `

// ---------- 1. Build the index once ----------
const postings = new Map() // word -> Map(document number -> weight)

function addWord(word, number, weight) {
  if (!postings.has(word)) postings.set(word, new Map())
  const found = postings.get(word)
  if (weight > (found.get(number) ?? 0)) found.set(number, weight)
}

const texts = documents.map((document, number) => {
  const phrases = {}
  for (const [field, weight] of Object.entries(WEIGHT)) {
    const parts = [document[field]?.en, document[field]?.bn].filter(Boolean)
    const counts = new Map()
    for (const part of parts) {
      // "fine-tuning" can also be found by typing "finetuning".
      const joined = (part.match(/[\p{L}\p{M}\p{N}]+(?:-[\p{L}\p{M}\p{N}]+)+/gu) ?? []).map((w) => w.replaceAll('-', ''))
      for (const word of [...allWords(part), ...allWords(joined.join(' '))]) {
        if (word.length > 1) counts.set(word, (counts.get(word) ?? 0) + 1)
      }
    }
    // A word used several times in a text is a better sign than one use.
    for (const [word, count] of counts) addWord(word, number, weight * (1 + 0.1 * Math.min(count - 1, 5)))
    phrases[field] = parts.map((part) => asPhrase(allWords(part))).join('|')
  }
  return phrases
})

const vocabulary = [...postings.keys()].map((word) => ({ word, stem: stem(word), sound: soundAlike(word) }))

// ---------- 2. Understand the query ----------
const ignored = new Set(settings.ignore.flatMap(allWords))
const groups = settings.related.map((group) => group.map(allWords))
const base = (word) => stem(soundAlike(word))
const sameWords = (a, b) => a.length === b.length && a.every((word, i) => base(word) === base(b[i]))

/**
 * Splits the query into terms. A term is one word, or several words that are
 * listed together as related words, such as "machine learning".
 */
function readTerms(words) {
  const terms = []
  for (let at = 0; at < words.length; ) {
    let length = 1
    let related = []
    for (const group of groups) {
      for (const entry of group) {
        if (entry.length >= length && sameWords(words.slice(at, at + entry.length), entry)) {
          const others = group.filter((other) => other !== entry)
          related = entry.length > length ? others : [...related, ...others]
          length = entry.length
        }
      }
    }
    terms.push({ words: words.slice(at, at + length), related })
    at += length
  }
  const useful = terms.filter((term) => term.words.some((word) => word.length > 1 && !ignored.has(word)))
  // If every word is a common word, search for them anyway.
  return useful.length > 0 ? useful : terms.filter((term) => term.words.some((word) => word.length > 1))
}

// ---------- 3. Find the documents for one term ----------
const cache = new Map() // typed word -> matching words (the reader types it often)

function matches(typed) {
  if (!cache.has(typed)) {
    if (cache.size > 200) cache.clear()
    cache.set(typed, matchingWords(typed, vocabulary))
  }
  return cache.get(typed)
}

const RANK = { exact: 4, form: 3, partial: 2, related: 1, similar: 0 }

/** Keeps the better of two matches of one document. */
function keep(into, number, score, kind, words, parts) {
  const hit = into.get(number) ?? { score: 0, kind, words: new Set(), parts: new Set() }
  if (score > hit.score) hit.score = score
  if (RANK[kind] > RANK[hit.kind]) hit.kind = kind
  words.forEach((word) => hit.words.add(word))
  parts.forEach((part) => hit.parts.add(part))
  into.set(number, hit)
}

/** The documents that contain one typed word: Map(document number -> hit). */
function findWord(typed) {
  const hits = new Map()
  for (const { word, score, kind } of matches(typed)) {
    for (const [number, weight] of postings.get(word)) {
      const partial = kind === 'partial'
      keep(hits, number, score * weight, kind, partial ? [] : [word], partial ? [typed] : [])
    }
  }
  return hits
}

/** Only documents found for every word; their scores are averaged. */
function findAll(words) {
  const [first, ...others] = words.filter((word) => word.length > 1).map(findWord)
  if (!first) return new Map()
  for (const [number, hit] of first) {
    if (!others.every((other) => other.has(number))) first.delete(number)
    else {
      for (const other of others) {
        const more = other.get(number)
        hit.score += more.score
        if (RANK[more.kind] < RANK[hit.kind]) hit.kind = more.kind
        more.words.forEach((word) => hit.words.add(word))
        more.parts.forEach((part) => hit.parts.add(part))
      }
      hit.score /= others.length + 1
    }
  }
  return first
}

/** Documents that use a related word or phrase. */
function addRelated(hits, entry, score = RELATED_SCORE) {
  if (entry.length === 1) {
    const wanted = stem(entry[0])
    for (const item of vocabulary) {
      if (item.stem !== wanted) continue
      for (const [number, weight] of postings.get(item.word)) {
        keep(hits, number, score * weight, 'related', [item.word], [])
      }
    }
    return
  }
  // The words of a phrase must be next to each other.
  const phrase = asPhrase(entry).trimEnd()
  texts.forEach((text, number) => {
    const field = Object.keys(WEIGHT).find((name) => text[name].includes(phrase))
    if (field) keep(hits, number, score * WEIGHT[field], 'related', entry, [])
  })
}

/**
 * A misspelt word also gets the related words of the word that was meant:
 * "plagarism" finds pages about "চৌর্যবৃত্তি" too.
 */
function addCorrection(hits, typed) {
  const found = matches(typed)
  if (found.some((match) => match.kind !== 'similar')) return // spelt correctly
  const meant = (entry) => found.some((match) => sameWords(entry, [match.word]))
  for (const group of groups.filter((entries) => entries.some(meant))) {
    for (const entry of group) addRelated(hits, entry, meant(entry) ? CORRECTED_SCORE : RELATED_SCORE)
  }
}

function findTerm({ words, related }) {
  const hits = findAll(words)
  related.forEach((entry) => addRelated(hits, entry))
  if (words.length === 1 && related.length === 0) addCorrection(hits, words[0])
  return hits
}

// ---------- 4. Put the results in order ----------
/**
 * Returns { results, partial, similar }.
 *   results  [{ document, kind, marks: { words, parts } }], best first
 *   partial  true if no page has every word of the query
 *   similar  the typed words that were only found by a similar spelling
 */
export default function search(query) {
  const empty = { results: [], partial: false, similar: [] }
  if (queryWords(query).length === 0) return empty

  const words = allWords(query)
  const terms = readTerms(words)
  const found = terms.map(findTerm)
  const numbers = new Set(found.flatMap((hits) => [...hits.keys()]))
  const matched = (number) => found.filter((hits) => hits.has(number)).length
  const best = Math.max(0, ...[...numbers].map(matched))
  if (best === 0) return empty

  const phrase = words.length > 1 ? asPhrase(words).trimEnd() : ''
  const whole = asPhrase(words)

  const results = [...numbers]
    // Normally every term must match. If no page has all of them, show the closest pages.
    .filter((number) => matched(number) === best)
    .map((number) => {
      const document = documents[number]
      const hits = found.map((map) => map.get(number)).filter(Boolean)
      let score = hits.reduce((sum, hit) => sum + hit.score, 0)
      const { title, body } = texts[number]
      if (title.split('|').includes(whole)) score += 8 // the title is exactly the query
      if (phrase && title.includes(phrase)) score += 10
      else if (phrase && body.includes(phrase)) score += 3
      return {
        document,
        number,
        score: score * (KIND_BOOST[document.kind] ?? 1),
        // The weakest of the matches describes the result.
        kind: hits.reduce((low, hit) => (RANK[hit.kind] < RANK[low] ? hit.kind : low), 'exact'),
        marks: {
          words: [...new Set(hits.flatMap((hit) => [...hit.words]))],
          parts: [...new Set(hits.flatMap((hit) => [...hit.parts]))],
        },
      }
    })
    .sort((a, b) => b.score - a.score || a.number - b.number)

  // A glossary term is only a short definition, so when a lesson also matches
  // well, the lesson is shown first.
  const lesson = results.findIndex((result) => result.document.kind === 'section')
  if (results[0]?.document.kind === 'glossary' && lesson > 0 && lesson < 5 && results[lesson].score > results[0].score / 2) {
    results.unshift(...results.splice(lesson, 1))
  }

  const similar = terms
    .filter((term) => term.words.length === 1)
    .map((term) => term.words[0])
    .filter((word) => matches(word).length > 0 && matches(word).every((match) => match.kind === 'similar'))

  return { results, partial: best < terms.length, similar }
}
