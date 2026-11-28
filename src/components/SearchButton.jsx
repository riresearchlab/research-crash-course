import { useTranslation } from 'react-i18next'
import SearchIcon from './SearchIcon.jsx'
import { useOpenSearch } from '../hooks/useOpenSearch.js'
import { loadSearch } from '../utils/loadSearch.js'

// Apple computers use the Command key, others use Ctrl.
const APPLE = /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent)

/** The search button in the header, styled like a search field on a Mac. */
export default function SearchButton() {
  const { t } = useTranslation()
  const openSearch = useOpenSearch()
  // Start downloading as soon as the reader moves towards the button.
  const prepare = () => loadSearch().catch(() => {})

  return (
    <button
      type="button"
      onClick={openSearch}
      onPointerEnter={prepare}
      onFocus={prepare}
      aria-haspopup="dialog"
      aria-keyshortcuts={APPLE ? 'Meta+K' : 'Control+K'}
      className="flex h-10 min-w-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-slate-100 px-2.5 text-sm text-slate-700 shadow-inner hover:border-slate-400 hover:bg-white sm:justify-start xl:w-64"
    >
      <SearchIcon className="size-4 shrink-0" />
      <span className="sr-only sm:not-sr-only">{t('search.button')}</span>
      <kbd className="ml-auto hidden rounded border border-slate-300 bg-white px-1.5 py-0.5 font-sans text-xs font-semibold whitespace-nowrap text-slate-600 lg:block">
        {APPLE ? '⌘ K' : 'Ctrl K'}
      </kbd>
    </button>
  )
}
