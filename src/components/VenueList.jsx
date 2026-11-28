import { useTranslation } from 'react-i18next'
import Badge from './Badge.jsx'
import conferences from '../data/venues/conferences.json'
import journals from '../data/venues/journals.json'
import { useLang } from '../hooks/useLang.js'
import { formatDate } from '../utils/lang.js'

const LISTS = { conferences, journals }

/**
 * Venues from data/venues/<list>.json. A block may show one field only:
 * { "type": "venues", "list": "conferences", "field": "AI and Machine Learning" }
 * Names and publishers stay in English. Every rank shows its source and date.
 */
export default function VenueList({ block }) {
  const lang = useLang()
  const { t } = useTranslation()
  const venues = LISTS[block.list].filter((venue) => !block.field || venue.field === block.field)

  return (
    <ul className="my-3 divide-y divide-slate-200 rounded-lg border border-slate-200">
      {venues.map((venue) => (
        <li key={venue.id} className="p-3">
          <a
            href={venue.url}
            target="_blank"
            rel="noreferrer"
            lang="en"
            className="font-bold text-accent underline underline-offset-2"
          >
            {venue.name} <span aria-hidden="true">↗</span>
          </a>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm">
            <Badge tone="accent">{t('venues.rank', { rank: venue.rank })}</Badge>
            <span lang="en">{venue.publisher}</span>
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {t('venues.source', { source: venue.rankSource, date: formatDate(venue.lastChecked, lang) })}
          </p>
        </li>
      ))}
    </ul>
  )
}
