import { Link, NavLink } from 'react-router'
import { useTranslation } from 'react-i18next'
import LanguageSwitch from './LanguageSwitch.jsx'
import SearchButton from './SearchButton.jsx'
import Text from './Text.jsx'
import site from '../data/site.json'
import { useLang } from '../hooks/useLang.js'

const LINKS = [
  { to: 'roadmap', key: 'nav.roadmap' },
  // Hidden on tablets, where there is no room for it (the menu still has it).
  { to: 'progress', key: 'nav.progress', wideOnly: true },
  { to: 'resources', key: 'nav.resources' },
]

export default function Header({ onOpenMenu, menuOpen }) {
  const lang = useLang()
  const { t } = useTranslation()

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-3 sm:gap-4 sm:px-6">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-expanded={menuOpen}
          aria-label={t('nav.openMenu')}
          className="grid size-10 shrink-0 place-items-center rounded-md border border-slate-300 lg:hidden"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" stroke="currentColor" strokeWidth="2">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
        <Link to={`/${lang}`} className="min-w-0 flex-1 leading-tight">
          <Text value={site.labName} className="block truncate font-bold text-accent" />
          <Text value={site.courseName} className="block truncate text-xs text-slate-600" />
        </Link>
        <SearchButton />
        <nav aria-label={t('nav.main')} className="hidden gap-1 md:flex">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={`/${lang}/${link.to}`}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm font-medium ${link.wideOnly ? 'hidden lg:block' : ''} ${
                  isActive ? 'bg-accent-soft text-accent-dark' : 'text-slate-700 hover:bg-slate-100'
                }`
              }
            >
              {t(link.key)}
            </NavLink>
          ))}
        </nav>
        <LanguageSwitch />
      </div>
    </header>
  )
}
