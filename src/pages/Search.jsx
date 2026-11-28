import { useDeferredValue, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import PageHeader from '../components/PageHeader.jsx'
import Breadcrumbs from '../components/Breadcrumbs.jsx'
import SearchResult from '../components/SearchResult.jsx'
import Notice from '../components/Notice.jsx'
import { useLang } from '../hooks/useLang.js'
import { useLoad } from '../hooks/useLoad.js'
import { usePageMeta } from '../hooks/usePageMeta.js'
import { loadSearch } from '../utils/loadSearch.js'
import { queryWords } from '../utils/searchText.js'
import { searchMessages } from '../utils/searchView.js'

const MAXIMUM_SHOWN = 30

/**
 * Keeps the search box and the address (?q=...) in step, so a search can be
 * shared, and survives refresh, the back button and the language switch.
 */
function useQuery() {
  const [params, setParams] = useSearchParams()
  const inAddress = params.get('q') ?? ''
  const [query, setQuery] = useState(inAddress)
  const lastSeen = useRef(inAddress)

  // The address changed by itself (back button, menu link): update the box.
  useEffect(() => {
    if (inAddress === lastSeen.current) return
    lastSeen.current = inAddress
    setQuery(inAddress)
  }, [inAddress])

  // The reader typed: update the address after a short pause.
  useEffect(() => {
    const timer = setTimeout(() => {
      if (query === lastSeen.current) return
      lastSeen.current = query
      setParams(query ? { q: query } : {}, { replace: true })
    }, 300)
    return () => clearTimeout(timer)
  }, [query, setParams])

  return [query, setQuery]
}

export default function Search() {
  const lang = useLang()
  const { t } = useTranslation()
  usePageMeta(t('nav.search'), t('search.hint'))
  const [query, setQuery] = useQuery()
  const { data: search, error } = useLoad('search', loadSearch)
  const wanted = useDeferredValue(query) // keeps typing smooth

  const searching = queryWords(wanted).length > 0
  const found = search && searching ? search(wanted) : null

  let messages = []
  if (searching && !search && !error) messages = [t('common.loading')]
  else if (found) messages = searchMessages({ found, shown: MAXIMUM_SHOWN, lang, t })

  return (
    <div className="max-w-3xl">
      <Breadcrumbs items={[{ label: { [lang]: t('nav.search') } }]} />
      <PageHeader title={t('nav.search')} />

      <form role="search" onSubmit={(event) => event.preventDefault()}>
        <label htmlFor="search-box" className="mb-1 block font-semibold">
          {t('search.label')}
        </label>
        <input
          id="search-box"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          autoFocus
          autoComplete="off"
          aria-describedby="search-hint"
          className="w-full rounded-md border border-slate-400 px-3 py-2.5 text-base"
        />
        <p id="search-hint" className="mt-1 text-sm text-slate-600">
          {t('search.hint')}
        </p>
      </form>

      {error && <Notice>{t('common.loadError')}</Notice>}
      <div role="status" className="mt-4 mb-2 text-sm text-slate-700">
        {messages.map((message, index) => (
          <p key={message} className={index === 0 ? 'font-semibold' : undefined}>
            {message}
          </p>
        ))}
      </div>
      <ol className="space-y-3">
        {found?.results.slice(0, MAXIMUM_SHOWN).map((result) => (
          <SearchResult key={result.document.key} result={result} />
        ))}
      </ol>
      {!searching && (
        <p className="text-slate-700">
          <Link to={`/${lang}/roadmap`} className="text-accent underline underline-offset-2">
            {t('home.viewRoadmap')}
          </Link>
        </p>
      )}
    </div>
  )
}
