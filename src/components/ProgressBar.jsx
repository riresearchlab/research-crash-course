import { useTranslation } from 'react-i18next'
import { useProgress } from '../hooks/useProgress.js'
import { useLang } from '../hooks/useLang.js'
import { countProgress } from '../utils/content.js'
import { formatNumber } from '../utils/lang.js'

/**
 * "Completed: 2 of 5" with a bar, for any list of sections. Only sections whose
 * content is written are counted.
 */
export default function ProgressBar({ sections, hideWhenEmpty = false }) {
  const lang = useLang()
  const { t } = useTranslation()
  const { done, total } = countProgress(sections, useProgress().completed)

  if (hideWhenEmpty && done === 0) return null
  if (total === 0) return <span className="block text-sm text-slate-600">{t('progress.noLessons')}</span>

  const text = t('progress.count', { done: formatNumber(done, lang), total: formatNumber(total, lang) })

  return (
    <span className="block">
      <span className="block text-sm text-slate-700">{text}</span>
      <progress value={done} max={total} aria-label={text} className="progress-bar mt-1" />
    </span>
  )
}
