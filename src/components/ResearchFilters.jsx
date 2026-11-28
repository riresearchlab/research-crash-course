import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import { useLang } from '../hooks/useLang.js'
import { formatNumber } from '../utils/lang.js'

/** A labelled drop-down list. options: [{ value, label }] */
export function FilterSelect({ label, value, onChange, options }) {
  const id = useId()
  return (
    <div className="max-w-full min-w-0">
      <label htmlFor={id} className="block text-sm font-bold text-slate-700">{label}</label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 min-h-11 w-full rounded-lg border border-slate-400 bg-white px-3"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </div>
  )
}

/** Year and "verified only" filters, with the number of papers shown. */
export default function ResearchFilters({ filter, children }) {
  const lang = useLang()
  const { t } = useTranslation()
  const years = [
    { value: '', label: t('research.allYears') },
    ...filter.years.map((year) => ({ value: String(year), label: formatNumber(year, lang) })),
  ]

  return (
    <div className="my-4 rounded-lg bg-slate-50 p-4">
      <div className="flex flex-wrap items-end gap-4">
        {children}
        <FilterSelect label={t('research.filterYear')} value={filter.year} onChange={filter.setYear} options={years} />
        <label className="flex min-h-11 items-center gap-2">
          <input
            type="checkbox"
            checked={filter.verifiedOnly}
            onChange={(event) => filter.setVerifiedOnly(event.target.checked)}
            className="size-5 accent-accent"
          />
          {t('research.verifiedOnly')}
        </label>
      </div>
      <p role="status" className="mt-2 text-sm text-slate-700">
        {t('research.showing', {
          shown: formatNumber(filter.visible.length, lang),
          total: formatNumber(filter.total, lang),
        })}
      </p>
    </div>
  )
}
