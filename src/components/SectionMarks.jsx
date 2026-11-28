import { useTranslation } from 'react-i18next'
import { useProgress } from '../hooks/useProgress.js'

/** Small ✓ and ★ signs beside a section in lists and menus. */
export default function SectionMarks({ sectionId }) {
  const { t } = useTranslation()
  const { completed, bookmarks } = useProgress()
  const marks = [
    completed.includes(sectionId) && { sign: '✓', label: t('progress.completedMark') },
    bookmarks.includes(sectionId) && { sign: '★', label: t('progress.bookmarkedMark') },
  ].filter(Boolean)

  return marks.map((mark) => (
    <span key={mark.sign} title={mark.label} className="ml-1 shrink-0 font-bold text-accent">
      <span aria-hidden="true">{mark.sign}</span>
      <span className="sr-only">({mark.label})</span>
    </span>
  ))
}
