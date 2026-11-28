// Turns the content files into a flat list of things that can be searched.

const LANGUAGES = ['en', 'bn']

/** Collects every { en, bn } text found inside a value, in one language. */
function collect(value, lang) {
  if (!value || typeof value !== 'object') return []
  if (typeof value.en === 'string') return value[lang] ? [value[lang]] : []
  return Object.values(value).flatMap((child) => collect(child, lang))
}

const bilingual = (make) => Object.fromEntries(LANGUAGES.map((lang) => [lang, make(lang)]))
const join = (parts) => parts.filter(Boolean).join(' · ')

export function buildDocuments({ sections, focus, faq, glossary, labs, grants }) {
  const sectionById = new Map(sections.map((section) => [section.id, section]))

  const fromSections = sections.map((section) => ({
    key: section.id,
    kind: 'section',
    url: `/sections/${section.id}`,
    number: section.number,
    ready: section.status === 'ready',
    title: section.title,
    summary: section.summary,
    // Code is the same in both languages.
    body: bilingual((lang) =>
      join([...collect(section.blocks, lang), ...section.blocks.map((block) => block.code)]),
    ),
  }))

  const fromFocus = focus.flatMap(({ sectionId, kind, entries }) =>
    entries.map((entry) => {
      const { title, ...rest } = entry
      // Paper titles are plain text in their original language.
      const bothTitles = typeof title === 'string' ? { en: title, bn: title } : title
      // Names, venues, years and metric names are not translated.
      const plain = [...(entry.authors ?? []), entry.venue, entry.year, ...(entry.metrics ?? [])]
      return {
        key: entry.id,
        kind,
        url: `/sections/${sectionId}#${entry.id}`,
        number: sectionById.get(sectionId)?.number ?? 0,
        ready: true,
        unverified: kind === 'research' && !entry.verified,
        title: bothTitles,
        summary: sectionById.get(sectionId)?.title,
        body: bilingual((lang) => join([...collect(rest, lang), ...plain])),
      }
    }),
  )

  const fromFaq = faq.map((item) => ({
    key: item.id,
    kind: 'faq',
    url: `/lab/faq#${item.id}`,
    number: 0,
    ready: true,
    title: item.question,
    summary: { en: '', bn: '' },
    body: item.answer,
  }))

  const fromGlossary = glossary.map((item) => ({
    key: item.id,
    kind: 'glossary',
    url: `/sections/010-research-glossary#${item.id}`,
    number: 10,
    ready: true,
    title: { en: item.term, bn: item.term },
    summary: { en: '', bn: '' },
    body: item.definition,
  }))

  // Labs and grants link to the section that shows their list.
  const fromDirectory = (kind, blockType, items, body) => {
    const section = sections.find((item) => item.blocks.some((block) => block.type === blockType))
    if (!section) return []
    return items.map((item) => ({
      key: item.id,
      kind,
      url: `/sections/${section.id}#${item.id}`,
      number: section.number,
      ready: true,
      title: { en: item.name, bn: item.name },
      summary: section.title,
      body: bilingual(body(item)),
    }))
  }
  const placeName = (list, id, lang) => list.find((place) => place.id === id)?.title[lang]

  const fromLabs = fromDirectory('lab', 'labs', labs.items, (lab) => (lang) =>
    join([lab.institution, placeName(labs.countries, lab.country, lang), ...collect(lab.summary, lang)]),
  )
  const fromGrants = fromDirectory('grant', 'grants', grants.items, (grant) => (lang) =>
    join([grant.funder, placeName(grants.regions, grant.region, lang), ...collect([grant.what, grant.who], lang)]),
  )

  return [...fromSections, ...fromFocus, ...fromFaq, ...fromGlossary, ...fromLabs, ...fromGrants]
}
