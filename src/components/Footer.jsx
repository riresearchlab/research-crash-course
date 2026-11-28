import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import Text from './Text.jsx'
import { LAB_PAGES } from './NavTree.jsx'
import site from '../data/site.json'
import { useLang } from '../hooks/useLang.js'

export default function Footer() {
  const lang = useLang()
  const { t } = useTranslation()

  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-6 text-sm text-slate-700 sm:px-6">
        <Text value={site.labName} as="p" className="font-bold" />
        <Text value={site.tagline} as="p" />
        <nav aria-label={t('nav.footer')} className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
          {LAB_PAGES.map((page) => (
            <Link key={page.to} to={`/${lang}/${page.to}`} className="underline underline-offset-2">
              {t(page.key)}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  )
}
