import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import PaletteOption from './PaletteOption.jsx'
import SearchIcon from './SearchIcon.jsx'
import { useLang } from '../hooks/useLang.js'
import { useLoad } from '../hooks/useLoad.js'
import { loadSearch } from '../utils/loadSearch.js'
import { queryWords } from '../utils/searchText.js'
import { searchMessages } from '../utils/searchView.js'

const MAXIMUM_SHOWN = 20

// Shown before the reader types anything.
const QUICK_LINKS = [
  { to: 'roadmap', key: 'nav.roadmap' },
  { to: 'research', key: 'research.libraryTitle' },
  { to: 'sections/147-well-known-research-labs', key: 'search.labs' },
  { to: 'sections/148-research-grants-and-how-to-apply', key: 'search.grants' },
  { to: 'resources', key: 'nav.resources' },
]

const optionId = (index) => `palette-option-${index}`

/**
 * The search box and its results inside the popup. The cursor stays in the box:
 * the arrow keys choose a result and Enter opens it.
 */
export default function PaletteSearch({ open, onClose }) {
  const lang = useLang()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const { data: search, error } = useLoad('search', loadSearch)
  const [query, setQuery] = useState('')
  const wanted = useDeferredValue(query) // keeps typing smooth
  // The chosen row. It goes back to the first row when the query changes.
  const [chosen, setChosen] = useState({ query: '', index: 0 })
  // It also goes back to the first row when the popup is closed.
  if (!open && chosen.index !== 0) setChosen({ query: '', index: 0 })

  const searching = queryWords(wanted).length > 0
  const found = useMemo(() => (search && searching ? search(wanted) : null), [search, searching, wanted])

  let options = []
  if (!searching) {
    options = QUICK_LINKS.map((link) => ({ to: `/${lang}/${link.to}`, label: t(link.key) }))
  } else if (found) {
    options = found.results.slice(0, MAXIMUM_SHOWN).map((result) => ({
      to: `/${lang}${result.document.url}`,
      result,
    }))
    if (found.results.length > MAXIMUM_SHOWN) {
      options.push({ to: `/${lang}/search?q=${encodeURIComponent(wanted)}`, label: t('search.all') })
    }
  }
  const active = chosen.query === wanted ? Math.min(chosen.index, options.length - 1) : 0
  const choose = (index) => setChosen({ query: wanted, index })

  let messages = []
  if (searching && !search) messages = [t(error ? 'common.loadError' : 'common.loading')]
  else if (found) messages = searchMessages({ found, shown: MAXIMUM_SHOWN, lang, t })

  // Keep the chosen row visible while moving with the arrow keys.
  useEffect(() => {
    document.getElementById(optionId(active))?.scrollIntoView({ block: 'nearest' })
  }, [active, wanted])

  // Called when a result is opened.
  function opened(to) {
    onClose()
    // Choosing the page that is already open: nothing reloads, so scroll to it here.
    const [path, hash] = to.split('#')
    if (path !== location.pathname + location.search || (hash && `#${hash}` !== location.hash)) return
    requestAnimationFrame(() => {
      const target = hash && document.getElementById(hash)
      if (!target) return window.scrollTo(0, 0)
      if (target.tagName === 'DETAILS') target.open = true
      target.scrollIntoView()
    })
  }

  function onKeyDown(event) {
    // Enter also confirms a word while typing with some Bangla keyboards.
    if (event.nativeEvent.isComposing || options.length === 0) return
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (step) {
      event.preventDefault()
      choose((active + step + options.length) % options.length)
    } else if (event.key === 'Enter' && wanted === query) {
      event.preventDefault()
      const { to } = options[active]
      opened(to)
      navigate(to)
    }
  }

  return (
    <div className="flex max-h-[inherit] flex-col">
      <div className="flex items-center gap-2 border-b-2 border-slate-200 px-3 focus-within:border-accent sm:px-4">
        <SearchIcon className="size-5 shrink-0 text-slate-500" />
        <input
          type="text"
          role="combobox"
          aria-label={t('search.label')}
          aria-expanded={options.length > 0}
          aria-controls="palette-list"
          aria-activedescendant={options.length > 0 ? optionId(active) : undefined}
          aria-autocomplete="list"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder={t('search.placeholder')}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          className="palette-input h-14 min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-slate-500"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label={t('nav.closeMenu')}
          className="shrink-0 rounded border border-slate-300 bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
        >
          esc
        </button>
      </div>

      <div role="status" className="px-4 text-xs text-slate-700">
        {messages.map((message) => (
          <p key={message} className="pt-2">
            {message}
          </p>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {!searching && (
          <p className="px-2 pb-1 text-xs font-bold tracking-wide text-slate-600 uppercase">{t('search.quick')}</p>
        )}
        <ul id="palette-list" role="listbox" aria-label={t('search.results')}>
          {options.map((option, index) => (
            <li key={option.to} role="presentation">
              <Link
                id={optionId(index)}
                role="option"
                aria-selected={index === active}
                tabIndex={-1}
                to={option.to}
                onMouseMove={() => index !== active && choose(index)}
                onClick={(event) => {
                  // Ctrl or Command click opens a new tab; keep the popup open then.
                  if (!event.metaKey && !event.ctrlKey && !event.shiftKey) opened(option.to)
                }}
                className={`block rounded-lg px-3 py-2 ${index === active ? 'bg-accent text-white' : ''}`}
              >
                <PaletteOption option={option} active={index === active} />
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <p className="hidden gap-4 border-t border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-600 sm:flex">
        <span>
          <kbd className="font-sans font-semibold">↑ ↓</kbd> {t('search.move')}
        </span>
        <span>
          <kbd className="font-sans font-semibold">Enter</kbd> {t('search.open')}
        </span>
        <span>
          <kbd className="font-sans font-semibold">Esc</kbd> {t('nav.closeMenu')}
        </span>
      </p>
    </div>
  )
}
