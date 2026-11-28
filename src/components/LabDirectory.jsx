import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Badge from './Badge.jsx'
import Notice from './Notice.jsx'
import Text from './Text.jsx'
import { FilterSelect } from './ResearchFilters.jsx'
import labs from '../data/directory/labs.json'
import { useHashScroll } from '../hooks/useHashScroll.js'
import { useLang } from '../hooks/useLang.js'
import { formatDate, formatNumber, pickText } from '../utils/lang.js'

/**
 * Research labs from data/directory/labs.json, grouped by country, with filters.
 * Used in a section file as { "type": "labs" }.
 * Lab and university names stay in English.
 */
export default function LabDirectory() {
  useHashScroll()
  const lang = useLang()
  const { t } = useTranslation()
  const [country, setCountry] = useState('')
  const [field, setField] = useState('')

  const visible = labs.items.filter(
    (lab) => (!country || lab.country === country) && (!field || lab.fields.includes(field)),
  )
  // The order of "countries" in the data file is the order on the page.
  const groups = labs.countries
    .map((item) => ({ ...item, labs: visible.filter((lab) => lab.country === item.id) }))
    .filter((group) => group.labs.length)

  const options = (all, list) => [
    { value: '', label: all },
    ...list.map((item) => ({ value: item.id, label: pickText(item.title, lang).text })),
  ]
  const fieldTitle = (id) => labs.fields.find((item) => item.id === id).title

  return (
    <div className="my-4">
      <div className="rounded-lg bg-slate-50 p-4">
        <div className="flex flex-wrap items-end gap-4">
          <FilterSelect label={t('directory.country')} value={country} onChange={setCountry}
            options={options(t('directory.allCountries'), labs.countries)} />
          <FilterSelect label={t('directory.field')} value={field} onChange={setField}
            options={options(t('directory.allFields'), labs.fields)} />
        </div>
        <p role="status" className="mt-2 text-sm text-slate-700">
          {t('directory.showingLabs', {
            shown: formatNumber(visible.length, lang),
            total: formatNumber(labs.items.length, lang),
          })}
        </p>
      </div>

      {visible.length === 0 && <Notice>{t('directory.noMatch')}</Notice>}

      {groups.map((group) => (
        <section key={group.id} className="mt-6">
          <h3 className="mb-2 text-lg font-bold">
            <Text value={group.title} />
          </h3>
          <ul className="space-y-3">
            {group.labs.map((lab) => (
              <li key={lab.id} id={lab.id} className="scroll-mt-24 rounded-lg border border-slate-300 p-4">
                <a href={lab.url} target="_blank" rel="noreferrer" lang="en"
                  className="font-bold break-words text-accent underline underline-offset-2">
                  {lab.name} <span aria-hidden="true">↗</span>
                </a>
                <p lang="en" className="text-sm font-semibold text-slate-700">{lab.institution}</p>
                <Text value={lab.summary} as="p" className="mt-1" />
                {lab.note && <Text value={lab.note} as="p" className="mt-1 text-sm text-amber-900" />}
                <p className="mt-2 flex flex-wrap items-center gap-2">
                  {lab.fields.map((id) => (
                    <Badge key={id}><Text value={fieldTitle(id)} /></Badge>
                  ))}
                  <span className="text-xs text-slate-600">
                    {t('directory.checked', { date: formatDate(lab.lastChecked, lang) })}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
