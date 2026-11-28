import { useTranslation } from 'react-i18next'
import Highlight from './Highlight.jsx'
import { useLang } from '../hooks/useLang.js'
import { pickText } from '../utils/lang.js'
import { preview } from '../utils/searchView.js'

/** The contents of one row in the search popup: a quick link or a result. */
export default function PaletteOption({ option, active }) {
  const lang = useLang()
  const { t } = useTranslation()
  if (!option.result) return <span className="block py-0.5 font-semibold">{option.label}</span>

  const { document, marks } = option.result
  const title = pickText(document.title, lang)
  const { text, language } = preview(option.result, lang)
  const mark = active ? 'bg-transparent font-bold text-white underline' : undefined
  const quiet = active ? 'text-white' : 'text-slate-600'
  const notes = [
    t(`search.type.${document.kind}`),
    !document.ready && t('common.comingSoon'),
    document.unverified && t('research.unverified'),
  ].filter(Boolean)

  return (
    <>
      <span className="flex items-start justify-between gap-3">
        <span className="min-w-0 font-semibold break-words" lang={title.isFallback ? 'en' : undefined}>
          <Highlight text={title.text} marks={marks} className={mark} />
        </span>
        <span className={`shrink-0 pt-0.5 text-xs ${quiet}`}>{notes.join(' · ')}</span>
      </span>
      {text && (
        <span className={`line-clamp-2 text-sm break-words sm:line-clamp-1 ${quiet}`} lang={language}>
          <Highlight text={text} marks={marks} className={mark} />
        </span>
      )}
    </>
  )
}
