import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Outlet, useLocation, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import NavTree from './NavTree.jsx'
import MobileMenu from './MobileMenu.jsx'
import SearchPalette from './SearchPalette.jsx'
import NotFound from '../pages/NotFound.jsx'
import { LanguageContext } from '../hooks/useLang.js'
import { SearchContext } from '../hooks/useOpenSearch.js'
import { isLanguage, preferredLanguage, rememberLanguage } from '../utils/lang.js'

/** The frame around every page: header, sidebar, content and footer. */
export default function Layout() {
  const params = useParams()
  const validLanguage = isLanguage(params.lang)
  const lang = validLanguage ? params.lang : preferredLanguage()
  const { t, i18n } = useTranslation()
  const { pathname, key } = useLocation()
  // The menu remembers which page it was opened on, so changing page closes it.
  const [menuOpenOn, setMenuOpenOn] = useState(null)
  // The search popup works the same way.
  const [searchOpenOn, setSearchOpenOn] = useState(null)
  const searchOpen = searchOpenOn === key
  const mainRef = useRef(null)
  // The page without its language, so switching language does not count as moving.
  const page = pathname.split('/').slice(2).join('/')
  const previousPage = useRef(page)

  // Keep the interface text and <html lang="..."> in step with the address.
  useLayoutEffect(() => {
    if (i18n.language !== lang) i18n.changeLanguage(lang)
    document.documentElement.lang = lang
    if (validLanguage) rememberLanguage(lang)
  }, [i18n, lang, validLanguage])

  const openSearch = useCallback(() => {
    setMenuOpenOn(null)
    setSearchOpenOn(key)
  }, [key])

  // Command+K (Mac) or Ctrl+K opens and closes the search from any page.
  useEffect(() => {
    function onKeyDown(event) {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return
      // With a Bangla keyboard layout the key gives a Bangla letter, so check its position too.
      const isK = /^[a-z]$/i.test(event.key) ? event.key.toLowerCase() === 'k' : event.code === 'KeyK'
      if (!isK) return
      event.preventDefault() // the browser would move to its own search bar
      if (searchOpen) setSearchOpenOn(null)
      else openSearch()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [searchOpen, openSearch])

  // On a new page, start at the top and move keyboard focus to the content.
  useEffect(() => {
    if (previousPage.current === page) return
    previousPage.current = page
    if (!window.location.hash) window.scrollTo(0, 0)
    // The search page puts the cursor in its search box; leave it there.
    const active = document.activeElement
    if (active?.tagName === 'INPUT' && mainRef.current?.contains(active)) return
    mainRef.current?.focus({ preventScroll: true })
  }, [page])

  return (
    <LanguageContext.Provider value={lang}>
      <SearchContext.Provider value={openSearch}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-accent focus:px-4 focus:py-2 focus:text-white"
        >
          {t('common.skipToContent')}
        </a>
        <Header onOpenMenu={() => setMenuOpenOn(pathname)} menuOpen={menuOpenOn === pathname} />
        <MobileMenu open={menuOpenOn === pathname} onClose={() => setMenuOpenOn(null)} />
        <SearchPalette open={searchOpen} onClose={() => setSearchOpenOn(null)} />
        <div className="mx-auto flex max-w-7xl">
          <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-72 shrink-0 overflow-y-auto border-r border-slate-200 p-4 lg:block">
            <NavTree label={t('nav.sidebar')} />
          </aside>
          <main id="main" ref={mainRef} tabIndex={-1} className="min-w-0 flex-1 px-4 py-6 outline-none sm:px-8">
            {validLanguage ? <Outlet /> : <NotFound />}
          </main>
        </div>
        <Footer />
      </SearchContext.Provider>
    </LanguageContext.Provider>
  )
}
