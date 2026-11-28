import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import Text from './Text.jsx'
import { useLang } from '../hooks/useLang.js'

/**
 * items: [{ label, to }] where label is a bilingual field. The last item is the
 * current page and has no link. "Home" is added automatically.
 */
export default function Breadcrumbs({ items }) {
  const lang = useLang()
  const { t } = useTranslation()

  return (
    <nav aria-label={t('common.breadcrumbs')} className="mb-4 text-sm text-slate-600">
      <ol className="flex flex-wrap items-center gap-x-2">
        <li>
          <Link to={`/${lang}`} className="underline underline-offset-2">
            {t('nav.home')}
          </Link>
        </li>
        {items.map((item, index) => (
          <li key={index} className="flex items-center gap-x-2">
            <span aria-hidden="true">/</span>
            {item.to ? (
              <Link to={`/${lang}/${item.to}`} className="underline underline-offset-2">
                <Text value={item.label} />
              </Link>
            ) : (
              <span aria-current="page">
                <Text value={item.label} />
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
