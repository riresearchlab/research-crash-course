import { NavLink, useLocation } from 'react-router'
import { useTranslation } from 'react-i18next'
import Text from './Text.jsx'
import SectionMarks from './SectionMarks.jsx'
import { useLang } from '../hooks/useLang.js'
import { findSection, moduleList, sectionsOfModule } from '../utils/content.js'
import { formatNumber } from '../utils/lang.js'

const PAGES = [
  { to: '', key: 'nav.home' },
  { to: 'roadmap', key: 'nav.roadmap' },
  { to: 'progress', key: 'nav.progress' },
  { to: 'quizzes', key: 'nav.quizzes' },
  { to: 'resources', key: 'nav.resources' },
]

export const LAB_PAGES = [
  { to: 'lab/faq', key: 'nav.faq' },
]

const linkClass = ({ isActive }) =>
  `block rounded-md px-2 py-1.5 text-sm ${
    isActive ? 'bg-accent-soft font-semibold text-accent-dark' : 'text-slate-700 hover:bg-slate-100'
  }`

/** All navigation links. Used by the desktop sidebar and the phone menu. */
export default function NavTree({ label }) {
  const lang = useLang()
  const { t } = useTranslation()
  const { pathname } = useLocation()
  // Which module should be open: the one that contains the current page.
  const [, , area, id] = pathname.split('/')
  const openModule = area === 'modules' ? id : area === 'sections' ? findSection(id)?.moduleId : undefined

  return (
    <nav aria-label={label}>
      <ul className="space-y-0.5">
        {PAGES.map((page) => (
          <li key={page.to}>
            <NavLink to={`/${lang}/${page.to}`} end className={linkClass}>
              {t(page.key)}
            </NavLink>
          </li>
        ))}
      </ul>

      <h2 className="mt-5 mb-1 px-2 text-xs font-bold tracking-wide text-slate-600 uppercase">{t('nav.modules')}</h2>
      {moduleList.map((module) => (
        <details key={module.id} open={module.id === openModule}>
          <summary className="cursor-pointer rounded-md px-2 py-1.5 text-sm font-semibold text-slate-800 hover:bg-slate-100">
            <Text value={module.title} />
          </summary>
          <ol className="mb-2 ml-2 border-l border-slate-200 pl-2">
            {sectionsOfModule(module.id).map((section) => (
              <li key={section.id}>
                <NavLink to={`/${lang}/sections/${section.id}`} className={linkClass}>
                  <span className="mr-1.5 text-slate-600">{formatNumber(section.number, lang)}.</span>
                  <Text value={section.title} />
                  <SectionMarks sectionId={section.id} />
                </NavLink>
              </li>
            ))}
          </ol>
        </details>
      ))}

      <h2 className="mt-5 mb-1 px-2 text-xs font-bold tracking-wide text-slate-600 uppercase">{t('nav.lab')}</h2>
      <ul className="space-y-0.5">
        {LAB_PAGES.map((page) => (
          <li key={page.to}>
            <NavLink to={`/${lang}/${page.to}`} className={linkClass}>
              {t(page.key)}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
