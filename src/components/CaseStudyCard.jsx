import { useTranslation } from 'react-i18next'
import Text from './Text.jsx'
import Badge from './Badge.jsx'
import { useLang } from '../hooks/useLang.js'
import { formatNumber } from '../utils/lang.js'

const FIELDS = ['problem', 'context', 'researchQuestion', 'method', 'data', 'challenges', 'extensionIdea']

/** One teaching scenario from data/focus/<topic>/case-studies.json */
export default function CaseStudyCard({ entry, number }) {
  const lang = useLang()
  const { t } = useTranslation()
  const written = FIELDS.some((field) => entry[field]?.en)

  return (
    <article id={entry.id} className="my-4 rounded-lg border border-slate-300 p-4">
      <Badge tone="accent">{t('caseStudy.teachingScenario')}</Badge>
      <h2 className="mt-2 text-lg font-bold">
        {formatNumber(number, lang)}. <Text value={entry.title} />
      </h2>
      {!written ? (
        <p className="mt-2 text-slate-600">{t('caseStudy.detailsSoon')}</p>
      ) : (
        <dl className="mt-3 space-y-3">
          {FIELDS.map((field) => (
            <div key={field}>
              <dt className="text-sm font-bold text-slate-600">{t(`caseStudy.${field}`)}</dt>
              <dd>
                <Text value={entry[field]} />
              </dd>
            </div>
          ))}
          <div>
            <dt className="text-sm font-bold text-slate-600">{t('caseStudy.metrics')}</dt>
            {/* Metric names are technical terms and stay in English. */}
            <dd className="mt-1 flex flex-wrap gap-2" lang="en">
              {entry.metrics.map((metric) => (
                <Badge key={metric}>{metric}</Badge>
              ))}
            </dd>
          </div>
        </dl>
      )}
    </article>
  )
}
