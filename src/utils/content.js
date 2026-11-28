// All content is read from the JSON files in src/data.
// Components ask this file for content; they never contain content themselves.
import modules from '../data/modules.json'
import topics from '../data/focus/topics.json'
import sectionIndex from 'virtual:section-index'

// Titles, statuses and kinds of all sections, needed on every page (see plugins/section-index.js).
// Full files are downloaded only when a page needs them (lazy loading).
// import.meta.glob is a Vite feature that collects many files at once.
const sectionFiles = import.meta.glob('../data/sections/*.json', { import: 'default' })
const caseStudyFiles = import.meta.glob('../data/focus/*/case-studies.json', { import: 'default' })
const researchFiles = import.meta.glob('../data/focus/*/research.json', { import: 'default' })
const quizFiles = import.meta.glob('../data/quizzes/*.json', { import: 'default' })

export const moduleList = [...modules].sort((a, b) => a.order - b.order)
export const topicList = topics

const sectionPath = (id) => `../data/sections/${id}.json`

/** Light information about every section, in course order. */
export const sectionList = moduleList.flatMap((module) =>
  module.sections.map((id) => ({
    id,
    number: Number(id.slice(0, 3)),
    moduleId: module.id,
    title: sectionIndex[id]?.title,
    status: sectionIndex[id]?.status,
    kind: sectionIndex[id]?.kind,
  })),
)

const sectionById = new Map(sectionList.map((section) => [section.id, section]))

export const findSection = (id) => sectionById.get(id)
export const findModule = (id) => moduleList.find((module) => module.id === id)
export const findTopic = (id) => topicList.find((topic) => topic.id === id)
export const sectionsOfModule = (moduleId) => sectionList.filter((section) => section.moduleId === moduleId)

/** Lessons and Focus Area sections can be bookmarked. Tool pages cannot. */
export const isStudySection = (section) => section.kind === 'lesson' || section.kind === 'focus'

/** A section can be marked complete once its content is written. */
export const canComplete = (section) => isStudySection(section) && section.status === 'ready'

/** How many of the sections that can be completed the reader has completed. */
export function countProgress(sections, completed) {
  const available = sections.filter(canComplete)
  return { done: available.filter((section) => completed.includes(section.id)).length, total: available.length }
}

/** The sections before and after this one (undefined at either end). */
export function neighbours(id) {
  const index = sectionList.findIndex((section) => section.id === id)
  return { previous: sectionList[index - 1], next: sectionList[index + 1] }
}

const load = (files, path) => (files[path] ? files[path]() : Promise.resolve(null))

/** Every quiz with its section, in course order. Used by the Quizzes page. */
export async function loadAllQuizzes() {
  const quizzes = await Promise.all(Object.values(quizFiles).map((read) => read()))
  return quizzes
    .map((quiz) => ({ quiz, section: sectionById.get(quiz.sectionId) }))
    .filter((item) => item.section)
    .sort((a, b) => a.section.number - b.section.number)
}

/** Every research entry of every Focus Area, with the topic it belongs to. */
export async function loadAllResearch() {
  const lists = await Promise.all(
    topicList.map(async (topic) => {
      const entries = (await load(researchFiles, `../data/focus/${topic.id}/research.json`)) ?? []
      return entries.map((entry) => ({ ...entry, topic: topic.id }))
    }),
  )
  return lists.flat()
}

/** Loads a full section, plus its quiz and focus-area entries when it has them. */
export async function loadSection(id) {
  const section = await load(sectionFiles, sectionPath(id))
  if (!section) return null

  let entries = []
  if (section.focus) {
    const files = section.focus.type === 'research' ? researchFiles : caseStudyFiles
    entries = (await load(files, `../data/focus/${section.focus.topic}/${section.focus.type}.json`)) ?? []
  }

  const quiz = section.quizId ? await load(quizFiles, `../data/quizzes/${section.quizId}.json`) : null
  return { section, entries, quiz }
}
