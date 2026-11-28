import { useTranslation } from 'react-i18next'
import { useProgress } from '../hooks/useProgress.js'
import { setBookmarked, setCompleted } from '../utils/progressStore.js'

const base = 'inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-semibold'
const off = 'border-slate-400 bg-white text-slate-800 hover:border-accent hover:bg-accent-soft'
const on = 'border-accent bg-accent text-white hover:bg-accent-dark'

function Toggle({ active, icon, label, onClick }) {
  return (
    <button type="button" onClick={onClick} className={`${base} ${active ? on : off}`}>
      <span aria-hidden="true">{icon}</span>
      {label}
    </button>
  )
}

export function CompleteButton({ sectionId }) {
  const { t } = useTranslation()
  const done = useProgress().completed.includes(sectionId)
  return (
    <Toggle
      active={done}
      icon={done ? '✓' : '○'}
      label={t(done ? 'progress.undoComplete' : 'progress.markComplete')}
      onClick={() => setCompleted(sectionId, !done)}
    />
  )
}

export function BookmarkButton({ sectionId }) {
  const { t } = useTranslation()
  const saved = useProgress().bookmarks.includes(sectionId)
  return (
    <Toggle
      active={saved}
      icon={saved ? '★' : '☆'}
      label={t(saved ? 'progress.removeBookmark' : 'progress.addBookmark')}
      onClick={() => setBookmarked(sectionId, !saved)}
    />
  )
}
