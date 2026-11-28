// The reader's progress: completed sections, bookmarks, checklist ticks and quiz
// scores. It is saved only in this browser. Nothing is sent anywhere.
import { readStorage, writeStorage } from './storage.js'

export const STORAGE_KEY = 'rcc-progress'

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value)
const textList = (value) => (Array.isArray(value) ? value.filter((item) => typeof item === 'string') : [])

/** Reads saved text. Anything missing or damaged becomes empty instead of crashing. */
function parse(text) {
  let saved
  try {
    saved = JSON.parse(text)
  } catch {
    saved = null
  }
  const data = isObject(saved) ? saved : {}
  return {
    completed: textList(data.completed), // section ids
    bookmarks: textList(data.bookmarks), // section ids
    // { sectionId: [English text of each ticked item] }
    checklists: Object.fromEntries(
      Object.entries(isObject(data.checklists) ? data.checklists : {}).map(([id, items]) => [id, textList(items)]),
    ),
    // { quizId: { score, total } }
    quizzes: Object.fromEntries(
      Object.entries(isObject(data.quizzes) ? data.quizzes : {}).filter(
        ([, result]) => Number.isInteger(result?.score) && Number.isInteger(result?.total),
      ),
    ),
  }
}

let state = parse(readStorage(STORAGE_KEY))
const listeners = new Set()
const notify = () => listeners.forEach((listener) => listener())

function save(next) {
  state = next
  writeStorage(STORAGE_KEY, JSON.stringify({ version: 1, ...state }))
  notify()
}

// When progress changes in another tab, show the change here too.
window.addEventListener('storage', (event) => {
  if (event.key !== STORAGE_KEY && event.key !== null) return
  state = parse(readStorage(STORAGE_KEY))
  notify()
})

export const getProgress = () => state

export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** False when the browser refuses to save, for example with storage blocked. */
export const canSaveProgress = () => writeStorage('rcc-storage-test', 'ok')

/** Adds the value to the list, or removes it when `wanted` is false. */
const withValue = (list, value, wanted) =>
  wanted ? [...list.filter((item) => item !== value), value] : list.filter((item) => item !== value)

export const setCompleted = (id, wanted) => save({ ...state, completed: withValue(state.completed, id, wanted) })

export const setBookmarked = (id, wanted) => save({ ...state, bookmarks: withValue(state.bookmarks, id, wanted) })

export function setChecked(sectionId, item, wanted) {
  const items = withValue(state.checklists[sectionId] ?? [], item, wanted)
  save({ ...state, checklists: { ...state.checklists, [sectionId]: items } })
}

export const saveQuizResult = (quizId, score, total) =>
  save({ ...state, quizzes: { ...state.quizzes, [quizId]: { score, total } } })

export const resetProgress = () => save(parse(null))
