import { lazy, Suspense } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import Text from './Text.jsx'
import Table from './Table.jsx'
import Glossary from './Glossary.jsx'
import VenueList from './VenueList.jsx'
import { useLang } from '../hooks/useLang.js'
import { useProgress } from '../hooks/useProgress.js'
import { setChecked } from '../utils/progressStore.js'
import { publicFile } from '../utils/basePath.js'

// The lab and grant lists are large, so they are downloaded only when needed.
const LabDirectory = lazy(() => import('./LabDirectory.jsx'))
const GrantDirectory = lazy(() => import('./GrantDirectory.jsx'))

// One small component for each block "type" allowed in a section JSON file.
// To add a new type: write a component here, add it to BLOCKS below, and add it
// to schemas/section.schema.json.

const Paragraph = ({ block }) => <Text value={block.text} as="p" className="my-3 whitespace-pre-line" />

const Heading = ({ block, id }) => (
  <h2 id={id} className="mt-8 mb-3 text-xl font-bold">
    <Text value={block.text} />
  </h2>
)

const List = ({ block }) => (
  <ul className="my-3 list-disc space-y-1.5 pl-6">
    {block.items.map((item, index) => (
      <li key={index}>
        <Text value={item} />
      </li>
    ))}
  </ul>
)

const Steps = ({ block }) => (
  <ol className="my-3 list-decimal space-y-2 pl-6 marker:font-bold marker:text-accent">
    {block.items.map((item, index) => (
      <li key={index} className="pl-1">
        <Text value={item} />
      </li>
    ))}
  </ol>
)

const Example = ({ block }) => (
  <figure className="my-4 rounded-lg border-l-4 border-accent bg-accent-soft p-4">
    <Text value={block.title} as="figcaption" className="mb-2 font-bold" />
    <Text value={block.text} as="p" className="whitespace-pre-line" />
  </figure>
)

const CALLOUT_TONES = {
  info: 'border-sky-700 bg-sky-50',
  tip: 'border-emerald-700 bg-emerald-50',
  warning: 'border-amber-700 bg-amber-50',
}

function Callout({ block }) {
  const { t } = useTranslation()
  return (
    <div role="note" className={`my-4 rounded-lg border-l-4 p-4 ${CALLOUT_TONES[block.tone] ?? CALLOUT_TONES.info}`}>
      <p className="font-bold">{block.title ? <Text value={block.title} /> : t(`callout.${block.tone ?? 'info'}`)}</p>
      <Text value={block.text} as="p" className="mt-1" />
    </div>
  )
}

// Code is never translated.
const Code = ({ block }) => (
  <figure className="my-4">
    <pre className="overflow-x-auto rounded-lg bg-slate-900 p-4 text-sm text-slate-100" tabIndex={0}>
      <code lang="en" data-language={block.language}>
        {block.code}
      </code>
    </pre>
    {block.caption && <Text value={block.caption} as="figcaption" className="mt-1 text-sm text-slate-600" />}
  </figure>
)

// Ticks are saved in the browser, remembered by the item's English text.
function Checklist({ block, sectionId }) {
  const { t } = useTranslation()
  const ticked = useProgress().checklists[sectionId] ?? []

  return (
    <div className="my-3">
      <ul className="space-y-2">
        {block.items.map((item, index) => (
          <li key={index}>
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={ticked.includes(item.en)}
                onChange={(event) => setChecked(sectionId, item.en, event.target.checked)}
                className="mt-1.5 size-4 shrink-0 accent-accent"
              />
              <Text value={item} />
            </label>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-slate-600">{t('progress.ticksSaved')}</p>
    </div>
  )
}

const Download = ({ block }) => (
  <p className="my-3">
    <a
      href={publicFile(block.file)}
      download
      className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2 font-semibold text-white hover:bg-accent-dark"
    >
      <span aria-hidden="true">↓</span>
      <Text value={block.label} />
    </a>
  </p>
)

function Links({ block }) {
  const lang = useLang()
  const linkClass = 'font-medium text-accent underline underline-offset-2'

  return (
    <ul className="my-3 space-y-2">
      {block.items.map((item, index) => (
        <li key={index}>
          {item.url.startsWith('/') ? (
            // A link inside this website: add the language to the address.
            <Link to={`/${lang}${item.url}`} className={linkClass}>
              <Text value={item.label} />
            </Link>
          ) : (
            <a href={item.url} target="_blank" rel="noreferrer" className={linkClass}>
              <Text value={item.label} /> <span aria-hidden="true">↗</span>
            </a>
          )}
          {item.note && <Text value={item.note} as="span" className="block text-sm text-slate-600" />}
        </li>
      ))}
    </ul>
  )
}

/** Shows "Loading" while a lazily downloaded list arrives. */
function Directory({ List }) {
  const { t } = useTranslation()
  return (
    <Suspense fallback={<p role="status">{t('common.loading')}</p>}>
      <List />
    </Suspense>
  )
}

const BLOCKS = {
  paragraph: Paragraph,
  heading: Heading,
  list: List,
  steps: Steps,
  table: Table,
  example: Example,
  callout: Callout,
  code: Code,
  checklist: Checklist,
  download: Download,
  links: Links,
  glossary: Glossary, // shows the terms in src/data/glossary.json
  venues: VenueList, // shows a list from src/data/venues
  labs: () => <Directory List={LabDirectory} />, // src/data/directory/labs.json
  grants: () => <Directory List={GrantDirectory} />, // src/data/directory/grants.json
}

/** headingIds: Map from block position to the anchor id used by "On this page". */
export default function Blocks({ blocks, headingIds, sectionId }) {
  return blocks.map((block, index) => {
    const Component = BLOCKS[block.type]
    return Component ? <Component key={index} block={block} id={headingIds.get(index)} sectionId={sectionId} /> : null
  })
}
