// Checks every JSON file the website uses. Run it with:  npm run validate
//   npm run validate -- --verbose   lists every warning
//
// ERRORS stop the check (exit code 1): invalid JSON, wrong structure, missing
// English text, duplicate ids, broken links, wrong section numbers, or fewer
// than 12 entries in a Focus Area file.
// WARNINGS are reminders: missing Bangla text and unverified research.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Ajv from 'ajv'
import { slugify } from '../src/utils/slug.js'

const EXPECTED_SECTIONS = 148
const MINIMUM_FOCUS_ENTRIES = 12

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dataDir = path.join(root, 'src/data')
const errors = []
const warnings = [] // { file, message }
const error = (file, message) => errors.push(`${file}: ${message}`)
const warn = (file, message) => warnings.push({ file, message })

// ---------- 1. Read and parse every file ----------
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((item) => {
    const full = path.join(dir, item.name)
    return item.isDirectory() ? walk(full) : full.endsWith('.json') ? [full] : []
  })

const files = new Map() // "sections/001-home.json" -> parsed content
for (const full of walk(dataDir)) {
  const name = path.relative(dataDir, full).split(path.sep).join('/')
  try {
    files.set(name, JSON.parse(readFileSync(full, 'utf8')))
  } catch (problem) {
    error(name, `invalid JSON (${problem.message})`)
  }
}

// ---------- 2. Check the structure against schemas/*.schema.json ----------
const ajv = new Ajv({ allErrors: true, strict: false })
for (const file of readdirSync(path.join(root, 'schemas'))) {
  ajv.addSchema(JSON.parse(readFileSync(path.join(root, 'schemas', file), 'utf8')))
}

function schemaFor(name) {
  if (name.startsWith('sections/')) return 'section'
  if (name.startsWith('quizzes/')) return 'quiz'
  if (name.startsWith('venues/')) return 'venues'
  if (name === 'focus/topics.json') return 'topics'
  if (name.startsWith('focus/')) return path.basename(name, '.json')
  return path.basename(name, '.json')
}

const invalid = new Set() // files with a wrong structure are skipped by later checks
for (const [name, content] of files) {
  const validate = ajv.getSchema(`${schemaFor(name)}.schema.json`)
  if (!validate) {
    error(name, 'there is no schema for this file (see the schemas folder)')
    invalid.add(name)
  } else if (!validate(content)) {
    invalid.add(name)
    for (const problem of validate.errors.filter((e) => e.keyword !== 'if')) {
      const detail = problem.params.additionalProperty ?? problem.params.allowedValues?.join(', ') ?? ''
      error(name, `${problem.instancePath || '(top level)'} ${problem.message} ${detail}`.trim())
    }
  }
}

const valid = (name) => (invalid.has(name) ? undefined : files.get(name))
const listOf = (name) => valid(name) ?? []
const named = (folder) => [...files.keys()].filter((n) => n.startsWith(`${folder}/`) && !invalid.has(n))

// ---------- 3. Text: English is required, Bangla is recommended ----------
const isText = (value) => value && typeof value === 'object' && !Array.isArray(value) && typeof value.en === 'string'

/** Visits every { en, bn } field. isOptional(path) says which may be left empty. */
function checkTexts(file, value, isOptional = () => false, at = '') {
  if (isText(value)) {
    const english = value.en.trim()
    const bangla = (value.bn ?? '').trim()
    if (!english && (bangla || !isOptional(at))) error(file, `missing English text at ${at}`)
    else if (english && !bangla) warn(file, `missing Bangla text at ${at}`)
    return
  }
  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) checkTexts(file, child, isOptional, `${at}/${key}`)
  }
}

// ---------- 4. Ids must be unique ----------
const seenIds = new Map()
function claimId(id, file) {
  if (seenIds.has(id)) error(file, `duplicate id "${id}" (also in ${seenIds.get(id)})`)
  else seenIds.set(id, file)
}

// ---------- 5. Sections ----------
const modules = listOf('modules.json')
const sections = named('sections').map((file) => ({ file, ...files.get(file) }))
const sectionById = new Map(sections.map((section) => [section.id, section]))

if (sections.length !== EXPECTED_SECTIONS) {
  error('sections', `expected ${EXPECTED_SECTIONS} valid section files, found ${sections.length}`)
}

for (const section of sections) {
  const { file, id, number, title } = section
  claimId(id, file)
  const expectedId = `${String(number).padStart(3, '0')}-${slugify(title.en)}`
  if (id !== expectedId) error(file, `id should be "${expectedId}" (number + English title)`)
  if (file !== `sections/${id}.json`) error(file, `file name should be ${id}.json`)

  const ready = section.status === 'ready'
  const needsSummary = ready && section.kind !== 'page'
  checkTexts(file, { ...section, file: undefined }, (at) => at === '/summary' && !needsSummary)
  if (ready && section.kind === 'lesson') {
    if (section.blocks.length === 0) error(file, 'a ready lesson needs content blocks')
    if (!section.updated) error(file, 'a ready lesson needs an "updated" date')
    if (!section.quizId) error(file, 'a ready lesson needs a quiz (quizId)')
  }
  for (const related of section.related) {
    if (related === id) error(file, 'a section cannot be related to itself')
    else if (!sectionById.has(related)) error(file, `broken related link "${related}"`)
  }
  if (section.quizId) {
    const quiz = files.get(`quizzes/${section.quizId}.json`)
    if (!quiz) error(file, `quiz "${section.quizId}" does not exist`)
    else if (quiz.sectionId !== id) error(file, `quiz "${section.quizId}" belongs to "${quiz.sectionId}"`)
  }
}

// Numbers must run 1, 2, 3 ... in the order given by modules.json.
const listed = [...modules].sort((a, b) => a.order - b.order).flatMap((m) => m.sections.map((id) => ({ id, module: m.id })))
listed.forEach(({ id, module }, index) => {
  const section = sectionById.get(id)
  if (!section) return error('modules.json', `lists a missing or invalid section "${id}"`)
  if (section.number !== index + 1) error(section.file, `wrong section number ${section.number}; expected ${index + 1}`)
  if (section.module !== module) error(section.file, `module should be "${module}"`)
})
for (const section of sections) {
  if (!listed.some((item) => item.id === section.id)) error(section.file, 'is not listed in modules.json')
}
for (const module of modules) claimId(`module:${module.id}`, 'modules.json')

// ---------- 6. Links and downloads ----------
const topics = listOf('focus/topics.json')
const PAGES = ['', 'roadmap', 'resources', 'research', 'search', 'progress', 'quizzes', ...['about', 'team', 'projects', 'publications', 'blog', 'join', 'faq'].map((p) => `lab/${p}`)]

function internalLinkExists(url) {
  const target = url.split('#')[0].replace(/^\/|\/$/g, '')
  const [area, id] = target.split('/')
  if (area === 'sections') return sectionById.has(id)
  if (area === 'modules') return modules.some((m) => m.id === id)
  if (area === 'focus') return topics.some((t) => t.id === id)
  return PAGES.includes(target)
}

function checkDownload(file, url) {
  if (!existsSync(path.join(root, 'public', url))) error(file, `download file public${url} does not exist`)
}

for (const section of sections) {
  for (const block of section.blocks) {
    if (block.type === 'download') checkDownload(section.file, block.file)
    if (block.type === 'links') {
      for (const link of block.items) {
        if (link.url.startsWith('/') && !internalLinkExists(link.url)) error(section.file, `broken link "${link.url}"`)
      }
    }
    if (block.type === 'table' && block.rows.some((row) => row.length !== block.headers.length)) {
      error(section.file, 'every table row needs one cell per header')
    }
  }
}

// ---------- 7. Focus Areas ----------
for (const topic of topics) {
  claimId(`topic:${topic.id}`, 'focus/topics.json')
  for (const [key, type] of [['caseStudiesSection', 'case-studies'], ['researchSection', 'research']]) {
    const section = sectionById.get(topic[key])
    if (section?.focus?.topic !== topic.id || section?.focus?.type !== type) {
      error('focus/topics.json', `${topic.id}.${key} does not point to the matching section`)
    }
    const file = `focus/${topic.id}/${type}.json`
    if (!files.has(file)) {
      error(file, 'file is missing')
      continue
    }
    const entries = valid(file)
    if (!entries) continue
    if (entries.length < MINIMUM_FOCUS_ENTRIES) {
      error(file, `has ${entries.length} entries; at least ${MINIMUM_FOCUS_ENTRIES} are required`)
    }
    entries.forEach((entry) => claimId(entry.id, file))

    if (type === 'case-studies') {
      // A planned topic only needs titles. A ready one needs every field.
      const ready = section?.status === 'ready'
      checkTexts(file, entries, (at) => !ready && !at.endsWith('/title'))
      if (ready && entries.some((entry) => entry.metrics.length === 0)) error(file, 'every case study needs at least one metric')
    } else {
      // Summaries may stay empty until someone has read the paper.
      checkTexts(file, entries, () => true)
      for (const entry of entries) {
        if (entry.verified) {
          if (!entry.url && !entry.doi) error(file, `${entry.id} is verified but has no url or doi`)
          if (!entry.lastChecked) error(file, `${entry.id} is verified but has no lastChecked date`)
          if (entry.authors.length === 0) error(file, `${entry.id} is verified but has no authors`)
        } else if (entry.findings.en || entry.limitations.en) {
          warn(file, `${entry.id} has findings or limitations but is unverified; add them only after reading the paper`)
        }
      }
      const unverified = entries.filter((entry) => !entry.verified).length
      if (unverified) warn(file, `${unverified} of ${entries.length} research entries are unverified`)
    }
  }
}

// ---------- 8. Everything else ----------
for (const file of named('quizzes')) {
  const quiz = files.get(file)
  claimId(quiz.id, file)
  if (file !== `quizzes/${quiz.id}.json`) error(file, `file name should be ${quiz.id}.json`)
  if (!sectionById.has(quiz.sectionId)) error(file, `sectionId "${quiz.sectionId}" does not exist`)
  checkTexts(file, quiz)
  quiz.questions.forEach((q, i) => {
    if (q.answer >= q.options.length) error(file, `question ${i + 1}: answer must be the position of an option (starting at 0)`)
  })
}

checkTexts('modules.json', modules)
checkTexts('focus/topics.json', topics)
if (valid('site.json')) checkTexts('site.json', valid('site.json'), (at) => at === '/join')
for (const file of ['faq.json', 'glossary.json', 'team.json', 'projects.json', 'publications.json', 'blog.json', 'resources.json', ...named('venues')]) {
  const entries = listOf(file)
  entries.forEach((entry) => claimId(entry.id, file))
  checkTexts(file, entries, (at) => at.endsWith('/bio'))
}
for (const item of listOf('resources.json')) {
  checkDownload('resources.json', item.file)
  if (!sectionById.has(item.section)) error('resources.json', `section "${item.section}" does not exist`)
}

// A "venues" block must find at least one venue to show.
for (const section of sections) {
  for (const block of section.blocks.filter((b) => b.type === 'venues')) {
    const list = listOf(`venues/${block.list}.json`).filter((v) => !block.field || v.field === block.field)
    if (!list.length) error(`sections/${section.id}.json`, `venues block finds nothing in venues/${block.list}.json`)
  }
}

// ---------- 9. Research labs and grants (src/data/directory) ----------
// Each "key" of an entry must name an id from the matching list in the same file.
function checkDirectory(file, lists) {
  const data = valid(file)
  if (!data) return
  checkTexts(file, data)
  for (const entry of data.items) {
    claimId(entry.id, file)
    for (const [key, list] of Object.entries(lists)) {
      for (const value of [entry[key]].flat()) {
        if (!data[list].some((item) => item.id === value)) error(file, `${entry.id}: "${value}" is not in "${list}"`)
      }
    }
  }
}
checkDirectory('directory/labs.json', { country: 'countries', fields: 'fields' })
checkDirectory('directory/grants.json', { region: 'regions', type: 'types', levels: 'levels' })

// ---------- 10. Interface text (src/locales) ----------
function flatten(object, prefix = '') {
  return Object.entries(object).flatMap(([key, value]) =>
    typeof value === 'object' ? flatten(value, `${prefix}${key}.`) : [[`${prefix}${key}`, String(value)]],
  )
}
try {
  const [en, bn] = ['en', 'bn'].map(
    (lang) => new Map(flatten(JSON.parse(readFileSync(path.join(root, `src/locales/${lang}.json`), 'utf8')))),
  )
  for (const [key, value] of en) {
    if (!value.trim()) error('locales/en.json', `missing English text for "${key}"`)
    if (!bn.get(key)?.trim()) warn('locales/bn.json', `missing Bangla text for "${key}"`)
  }
  for (const key of bn.keys()) if (!en.has(key)) error('locales/en.json', `missing English text for "${key}"`)
} catch (problem) {
  error('locales', problem.message)
}

// ---------- Report ----------
const planned = sections.filter((section) => section.status === 'planned').length
console.log(`Checked ${files.size} data files: ${sections.length} sections (${sections.length - planned} ready, ${planned} planned).`)

if (warnings.length) {
  console.log(`\n${warnings.length} warning(s):`)
  if (process.argv.includes('--verbose')) {
    warnings.forEach(({ file, message }) => console.log(`  - ${file}: ${message}`))
  } else {
    const byFile = Map.groupBy(warnings, (w) => w.file)
    for (const [file, list] of byFile) {
      console.log(`  - ${file}: ${list[0].message}${list.length > 1 ? ` (+${list.length - 1} more)` : ''}`)
    }
  }
}

if (errors.length) {
  console.error(`\n${errors.length} error(s):`)
  errors.forEach((message) => console.error(`  x ${message}`))
  process.exit(1)
}
console.log('\nValidation passed.')
