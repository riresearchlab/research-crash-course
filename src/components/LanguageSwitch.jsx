import { Link, useLocation } from 'react-router'
import { useTranslation } from 'react-i18next'
import { LANGUAGES, pathInLanguage } from '../utils/lang.js'
import { useLang } from '../hooks/useLang.js'

/** EN / বাংলা switch. The reader stays on the same page. */
export default function LanguageSwitch() {
  const lang = useLang()
  const { t } = useTranslation()
  const { pathname, search, hash } = useLocation()

  return (
    <div role="group" aria-label={t('language.label')} className="flex shrink-0 rounded-md border border-slate-300 p-0.5">
      {LANGUAGES.map((code) => (
        <Link
          key={code}
          to={{ pathname: pathInLanguage(pathname, code), search, hash }}
          lang={code}
          hrefLang={code}
          aria-current={code === lang ? 'true' : undefined}
          className={`rounded px-2.5 py-1 text-sm font-semibold ${
            code === lang ? 'bg-accent text-white' : 'text-slate-700 hover:bg-slate-100'
          }`}
        >
          {t(`language.${code}`)}
        </Link>
      ))}
    </div>
  )
}
