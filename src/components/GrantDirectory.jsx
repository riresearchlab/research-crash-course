import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Badge from './Badge.jsx'
import Notice from './Notice.jsx'
import Text from './Text.jsx'
import { FilterSelect } from './ResearchFilters.jsx'
import grants from '../data/directory/grants.json'
import { useHashScroll } from '../hooks/useHashScroll.js'
import { useLang } from '../hooks/useLang.js'
import { formatDate, formatNumber, pickText } from '../utils/lang.js'

const titleIn = (list, id) => list.find((item) => item.id === id).title
const linkClass = 'font-medium text-accent underline underline-offset-2'

function GrantCard({ grant }) {
  const lang = useLang()
  const { t } = useTranslation()

  return (
    <li id={grant.id} className="scroll-mt-24 rounded-lg border border-slate-300 p-4">
      <h3 className="text-lg font-bold break-words" lang="en">{grant.name}</h3>
      <p lang="en" className="text-sm font-semibold text-slate-700">{grant.funder}</p>
      <p className="mt-2 flex flex-wrap gap-2">
        <Badge tone="accent"><Text value={titleIn(grants.regions, grant.region)} /></Badge>
        <Badge tone="accent"><Text value={titleIn(grants.types, grant.type)} /></Badge>
        {grant.levels.map((id) => (
          <Badge key={id}><Text value={titleIn(grants.levels, id)} /></Badge>
        ))}
      </p>

      <Text value={grant.what} as="p" className="mt-2" />
      <h4 className="mt-3 text-sm font-bold">{t('directory.who')}</h4>
      <Text value={grant.who} as="p" />
      {grant.note && <Text value={grant.note} as="p" className="mt-2 text-sm text-amber-900" />}

      {/* <details> is a built-in "show more" box that works with the keyboard. */}
      <details className="mt-3 rounded-md bg-slate-50 p-3">
        <summary className="cursor-pointer font-bold text-accent">{t('directory.howToApply')}</summary>
        <ol className="mt-2 list-decimal space-y-1 pl-6">
          {grant.steps.map((step) => (
            <li key={step.en}><Text value={step} /></li>
          ))}
        </ol>
      </details>

      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <a href={grant.url} target="_blank" rel="noreferrer" className={linkClass}>
          {t('directory.officialPage')} <span aria-hidden="true">↗</span>
          <span className="sr-only">: {grant.name}</span>
        </a>
        {grant.sources.map((url, index) => (
          <a key={url} href={url} target="_blank" rel="noreferrer" className={linkClass}>
            {t('directory.moreSource', { number: formatNumber(index + 1, lang) })} <span aria-hidden="true">↗</span>
            <span className="sr-only">: {grant.name}</span>
          </a>
        ))}
      </p>
      <p className="mt-1 text-xs text-slate-600">
        {t('directory.checked', { date: formatDate(grant.lastChecked, lang) })}
      </p>
    </li>
  )
}

/**
 * Grants from data/directory/grants.json with filters.
 * Used in a section file as { "type": "grants" }.
 * Grant and funder names stay in English.
 */
export default function GrantDirectory() {
  useHashScroll()
  const lang = useLang()
  const { t } = useTranslation()
  const [region, setRegion] = useState('')
  const [level, setLevel] = useState('')
  const [type, setType] = useState('')

  // The order of "regions" in the data file is the order on the page.
  const position = (grant) => grants.regions.findIndex((item) => item.id === grant.region)
  const visible = grants.items
    .filter(
      (grant) =>
        (!region || grant.region === region) &&
        (!level || grant.levels.includes(level)) &&
        (!type || grant.type === type),
    )
    .sort((a, b) => position(a) - position(b))

  const options = (all, list) => [
    { value: '', label: all },
    ...list.map((item) => ({ value: item.id, label: pickText(item.title, lang).text })),
  ]

  return (
    <div className="my-4">
      <div className="rounded-lg bg-slate-50 p-4">
        <div className="flex flex-wrap items-end gap-4">
          <FilterSelect label={t('directory.region')} value={region} onChange={setRegion}
            options={options(t('directory.allRegions'), grants.regions)} />
          <FilterSelect label={t('directory.level')} value={level} onChange={setLevel}
            options={options(t('directory.allLevels'), grants.levels)} />
          <FilterSelect label={t('directory.type')} value={type} onChange={setType}
            options={options(t('directory.allTypes'), grants.types)} />
        </div>
        <p role="status" className="mt-2 text-sm text-slate-700">
          {t('directory.showingGrants', {
            shown: formatNumber(visible.length, lang),
            total: formatNumber(grants.items.length, lang),
          })}
        </p>
      </div>

      {visible.length === 0 && <Notice>{t('directory.noMatch')}</Notice>}
      <ul className="mt-4 space-y-4">
        {visible.map((grant) => (
          <GrantCard key={grant.id} grant={grant} />
        ))}
      </ul>
    </div>
  )
}
