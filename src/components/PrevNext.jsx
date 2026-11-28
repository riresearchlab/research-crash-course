import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import Text from './Text.jsx'
import { useLang } from '../hooks/useLang.js'
import { neighbours } from '../utils/content.js'

/** Previous and next section buttons. */
export default function PrevNext({ sectionId }) {
  const lang = useLang()
  const { t } = useTranslation()
  const { previous, next } = neighbours(sectionId)

  const card = (section, label, alignRight) => (
    <Link
      to={`/${lang}/sections/${section.id}`}
      className={`block rounded-lg border border-slate-300 p-4 hover:border-accent hover:bg-accent-soft ${
        alignRight ? 'text-right sm:col-start-2' : ''
      }`}
    >
      <span className="block text-xs font-semibold text-slate-600">{label}</span>
      <Text value={section.title} className="font-semibold text-accent" />
    </Link>
  )

  return (
    <nav aria-label={t('section.pagination')} className="mt-10 grid gap-3 sm:grid-cols-2">
      {previous && card(previous, `← ${t('section.previous')}`, false)}
      {next && card(next, `${t('section.next')} →`, true)}
    </nav>
  )
}
