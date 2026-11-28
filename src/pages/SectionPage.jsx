import { useEffect } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import Text from '../components/Text.jsx'
import PageHeader from '../components/PageHeader.jsx'
import Breadcrumbs from '../components/Breadcrumbs.jsx'
import TableOfContents from '../components/TableOfContents.jsx'
import PrevNext from '../components/PrevNext.jsx'
import Blocks from '../components/Blocks.jsx'
import Notice from '../components/Notice.jsx'
import CaseStudyCard from '../components/CaseStudyCard.jsx'
import ResearchCard from '../components/ResearchCard.jsx'
import ResearchFilters from '../components/ResearchFilters.jsx'
import Quiz from '../components/Quiz.jsx'
import { BookmarkButton, CompleteButton } from '../components/ProgressButtons.jsx'
import NotFound from './NotFound.jsx'
import Home from './Home.jsx'
import About from './lab/About.jsx'
import Team from './lab/Team.jsx'
import ProjectsAndPublications from './lab/ProjectsAndPublications.jsx'
import Blog from './lab/Blog.jsx'
import Join from './lab/Join.jsx'
import Faq from './lab/Faq.jsx'
import { ProgressContent } from './Progress.jsx'
import { QuizzesContent } from './Quizzes.jsx'
import { useLang } from '../hooks/useLang.js'
import { useLoad } from '../hooks/useLoad.js'
import { usePageMeta } from '../hooks/usePageMeta.js'
import { useResearchFilter } from '../hooks/useResearchFilter.js'
import { canComplete, findModule, findSection, isStudySection, loadSection } from '../utils/content.js'
import { formatDate, formatNumber, pickText } from '../utils/lang.js'
import { slugify } from '../utils/slug.js'

// Sections of kind "page" show a working page instead of a lesson.
// The key is the "page" value in the section's JSON file.
const FUNCTIONAL_PAGES = {
  home: Home,
  about: About,
  team: Team,
  'projects-publications': ProjectsAndPublications,
  blog: Blog,
  join: Join,
  faq: Faq,
  progress: ProgressContent,
  quizzes: QuizzesContent,
}

/** Gives every heading block an anchor id that is the same in both languages. */
function headingAnchors(blocks) {
  const ids = new Map()
  const toc = []
  blocks.forEach((block, index) => {
    if (block.type !== 'heading') return
    const base = block.id || slugify(block.text.en) || 'heading'
    const id = [...ids.values()].includes(base) ? `${base}-${index}` : base
    ids.set(index, id)
    toc.push({ id, title: block.text })
  })
  return { ids, toc }
}

function Lesson({ data }) {
  const { section, entries, quiz } = data
  const lang = useLang()
  const { t } = useTranslation()
  const { hash } = useLocation()
  usePageMeta(pickText(section.title, lang).text, pickText(section.summary, lang).text)

  // Content arrives after the address changes, so jump to "#heading" here.
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
  }, [hash, section.id])

  const isResearch = section.focus?.type === 'research'
  const filter = useResearchFilter(entries)
  const shownEntries = isResearch ? filter.visible : entries
  const { ids, toc } = headingAnchors(section.blocks)
  // "On this page" lists the headings and, on Focus Area pages, every entry.
  // Paper titles are plain strings, so they are used as they are in both languages.
  const contents = [
    ...toc,
    ...shownEntries.map(({ id, title }) => ({
      id,
      title: typeof title === 'string' ? { en: title, bn: title } : title,
    })),
    ...(quiz ? [{ id: 'quiz', title: { [lang]: t('quiz.title') } }] : []),
  ]
  const planned = section.status !== 'ready'

  return (
    <div className="flex gap-8">
      <article className="max-w-3xl min-w-0 flex-1">
        <PageHeader title={<>{formatNumber(section.number, lang)}. <Text value={section.title} /></>}>
          <Text value={section.summary} as="p" className="mt-3 text-lg text-slate-700" />
          {!planned && (
            <p className="mt-2 flex flex-wrap gap-x-4 text-sm text-slate-600">
              <span>{t(`level.${section.level}`)}</span>
              {section.readingMinutes > 0 && (
                <span>{t('section.readingTime', { minutes: formatNumber(section.readingMinutes, lang) })}</span>
              )}
              {section.updated && <span>{t('section.updated', { date: formatDate(section.updated, lang) })}</span>}
            </p>
          )}
          {isStudySection(section) && (
            <div className="mt-4 flex flex-wrap gap-2">
              {canComplete(section) && <CompleteButton sectionId={section.id} />}
              <BookmarkButton sectionId={section.id} />
            </div>
          )}
        </PageHeader>

        <TableOfContents items={contents} variant="inline" />

        {planned && <Notice>{t(`section.${section.page ? 'page' : section.focus ? 'focus' : 'content'}Soon`)}</Notice>}
        <Blocks blocks={section.blocks} headingIds={ids} sectionId={section.id} />

        {isResearch && entries.length > 0 && (
          <>
            <Notice>{t('research.notice')}</Notice>
            <ResearchFilters filter={filter} />
            <p>
              <Link to={`/${lang}/research`} className="font-medium text-accent underline underline-offset-2">
                {t('research.openLibrary')}
              </Link>
            </p>
            {filter.visible.length === 0 && <Notice>{t('research.noMatch')}</Notice>}
          </>
        )}
        {shownEntries.map((entry) => {
          // A paper keeps its number when the list is filtered.
          const number = entries.indexOf(entry) + 1
          return isResearch ? (
            <ResearchCard key={entry.id} entry={entry} number={number} />
          ) : (
            <CaseStudyCard key={entry.id} entry={entry} number={number} />
          )
        })}

        {quiz && (
          <>
            <h2 id="quiz" className="mt-8 mb-3 text-xl font-bold">{t('quiz.title')}</h2>
            <Quiz key={quiz.id} quiz={quiz} />
          </>
        )}

        {section.related.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-2 text-xl font-bold">{t('section.related')}</h2>
            <ul className="list-disc space-y-1 pl-6">
              {section.related.map(findSection).filter(Boolean).map((related) => (
                <li key={related.id}>
                  <Link to={`/${lang}/sections/${related.id}`} className="text-accent underline underline-offset-2">
                    <Text value={related.title} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {canComplete(section) && (
          <div className="mt-8">
            <CompleteButton sectionId={section.id} />
          </div>
        )}

        <PrevNext sectionId={section.id} />
      </article>
      <TableOfContents items={contents} variant="side" />
    </div>
  )
}

export default function SectionPage() {
  const { sectionId } = useParams()
  const info = findSection(sectionId)
  if (!info) return <NotFound />

  const module = findModule(info.moduleId)

  return (
    <>
      <Breadcrumbs items={[{ label: module.title, to: `modules/${module.id}` }, { label: info.title }]} />
      <SectionBody info={info} />
    </>
  )
}

function SectionBody({ info }) {
  const { t } = useTranslation()
  const { loading, data, error } = useLoad(info.id, loadSection)

  if (loading) return <p role="status">{t('common.loading')}</p>
  if (error || !data) return <Notice>{t('common.loadError')}</Notice>

  const Page = data.section.status === 'ready' ? FUNCTIONAL_PAGES[data.section.page] : undefined
  if (Page) {
    return (
      <>
        <Page />
        <div className="max-w-3xl">
          <PrevNext sectionId={info.id} />
        </div>
      </>
    )
  }
  return <Lesson data={data} />
}
