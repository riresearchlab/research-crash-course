import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import Text from './Text.jsx'
import Badge from './Badge.jsx'
import SectionMarks from './SectionMarks.jsx'
import { useLang } from '../hooks/useLang.js'
import { formatNumber } from '../utils/lang.js'

/** A numbered list of section links with a "Coming soon" mark for unwritten ones. */
export default function SectionList({ sections }) {
  const lang = useLang()
  const { t } = useTranslation()

  return (
    <ol className="divide-y divide-slate-200 rounded-lg border border-slate-200">
      {sections.map((section) => (
        <li key={section.id}>
          <Link to={`/${lang}/sections/${section.id}`} className="flex items-start gap-3 p-3 hover:bg-accent-soft">
            <span className="w-9 shrink-0 text-right text-slate-600">{formatNumber(section.number, lang)}.</span>
            <Text value={section.title} className="flex-1 font-medium" />
            <SectionMarks sectionId={section.id} />
            {section.status !== 'ready' && <Badge>{t('common.comingSoon')}</Badge>}
          </Link>
        </li>
      ))}
    </ol>
  )
}
