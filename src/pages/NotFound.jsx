import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import PageHeader from '../components/PageHeader.jsx'
import { useLang } from '../hooks/useLang.js'
import { usePageMeta } from '../hooks/usePageMeta.js'

export default function NotFound() {
  const lang = useLang()
  const { t } = useTranslation()
  usePageMeta(t('notFound.title'))

  return (
    <div className="max-w-xl py-10">
      <PageHeader title={t('notFound.title')}>
        <p className="mt-2 text-slate-700">{t('notFound.text')}</p>
      </PageHeader>
      <div className="flex flex-wrap gap-3">
        <Link to={`/${lang}`} className="rounded-md bg-accent px-5 py-2.5 font-semibold text-white">
          {t('nav.home')}
        </Link>
        <Link to={`/${lang}/roadmap`} className="rounded-md border border-accent px-5 py-2.5 font-semibold text-accent">
          {t('nav.roadmap')}
        </Link>
      </div>
    </div>
  )
}
