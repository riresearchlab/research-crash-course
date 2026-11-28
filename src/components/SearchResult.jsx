import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import Badge from './Badge.jsx'
import Highlight from './Highlight.jsx'
import { useLang } from '../hooks/useLang.js'
import { pickText } from '../utils/lang.js'
import { preview } from '../utils/searchView.js'

/** One result on the search page. `result` comes from utils/search.js. */
export default function SearchResult({ result }) {
  const lang = useLang()
  const { t } = useTranslation()
  const { document, marks } = result
  const title = pickText(document.title, lang)
  const { text, language } = preview(result, lang)

  return (
    <li className="rounded-lg border border-slate-300 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="accent">{t(`search.type.${document.kind}`)}</Badge>
        {!document.ready && <Badge>{t('common.comingSoon')}</Badge>}
        {document.unverified && <Badge tone="warning">{t('research.unverified')}</Badge>}
      </div>
      <Link to={`/${lang}${document.url}`} className="mt-1 block font-bold text-accent underline underline-offset-2">
        <span lang={title.isFallback ? 'en' : undefined}>
          <Highlight text={title.text} marks={marks} />
        </span>
      </Link>
      {text && (
        <p className="mt-1 text-sm break-words text-slate-700" lang={language}>
          <Highlight text={text} marks={marks} />
        </p>
      )}
    </li>
  )
}
