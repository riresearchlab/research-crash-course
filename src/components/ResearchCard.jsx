import { useTranslation } from 'react-i18next'
import Text from './Text.jsx'
import Badge from './Badge.jsx'
import CopyCitation from './CopyCitation.jsx'
import { useLang } from '../hooks/useLang.js'
import { formatDate, formatNumber } from '../utils/lang.js'

const SUMMARIES = ['problem', 'method', 'findings', 'limitations', 'researchGap']

/** One paper from data/focus/<topic>/research.json */
export default function ResearchCard({ entry, number }) {
  const lang = useLang()
  const { t } = useTranslation()
  const link = entry.url || (entry.doi ? `https://doi.org/${entry.doi}` : '')

  return (
    <article id={entry.id} className="my-4 rounded-lg border border-slate-300 p-4">
      {entry.verified ? (
        <Badge tone="accent">
          {t('research.verified', { date: formatDate(entry.lastChecked, lang) })}
        </Badge>
      ) : (
        <Badge tone="warning">{t('research.unverified')}</Badge>
      )}
      {/* Paper titles, authors and venues stay in their original language. */}
      <h2 className="mt-2 text-lg font-bold">
        {formatNumber(number, lang)}. <span lang="en">{entry.title}</span>
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        {entry.authors.length > 0 && <span lang="en">{entry.authors.join(', ')} · </span>}
        {t('research.year', { year: formatNumber(entry.year, lang) })}
        {entry.venue && <span lang="en"> · {entry.venue}</span>}
      </p>
      {link && (
        <p className="mt-1 text-sm">
          <a href={link} target="_blank" rel="noreferrer" className="font-medium text-accent underline">
            {t('research.source')} <span aria-hidden="true">↗</span>
          </a>
        </p>
      )}
      <dl className="mt-2 space-y-2">
        {SUMMARIES.filter((field) => entry[field]?.en).map((field) => (
          <div key={field}>
            <dt className="text-sm font-bold text-slate-600">{t(`research.${field}`)}</dt>
            <dd>
              <Text value={entry[field]} />
            </dd>
          </div>
        ))}
      </dl>
      {/* Only checked entries can be copied as a citation. */}
      {entry.verified && <CopyCitation entry={entry} />}
    </article>
  )
}
