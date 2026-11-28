import { useTranslation } from 'react-i18next'
import { useLang } from '../hooks/useLang.js'
import { pickText } from '../utils/lang.js'

/**
 * Shows a bilingual field { "en": "...", "bn": "..." } in the page language.
 * If the Bangla is missing it shows English with a small note.
 */
export default function Text({ value, as: Tag = 'span', className }) {
  const lang = useLang()
  const { t } = useTranslation()
  const { text, isFallback } = pickText(value, lang)
  if (!text) return null

  return (
    <Tag className={className} lang={isFallback ? 'en' : undefined}>
      {text}
      {isFallback && (
        <span lang={lang} className="ml-2 inline-block rounded bg-amber-100 px-1.5 text-xs font-normal whitespace-nowrap text-amber-900">
          {t('common.translationSoon')}
        </span>
      )}
    </Tag>
  )
}
