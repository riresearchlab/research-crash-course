import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { citationText } from '../utils/citation.js'

/** Copies the citation. If the browser refuses, the text is shown so it can be selected. */
export default function CopyCitation({ entry }) {
  const { t } = useTranslation()
  const [status, setStatus] = useState('')
  const text = citationText(entry)

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setStatus('copied')
    } catch {
      setStatus('manual')
    }
  }

  return (
    <div className="mt-3">
      <button
        type="button"
        onClick={copy}
        className="min-h-11 rounded-lg border border-accent px-4 py-2 text-sm font-semibold text-accent hover:bg-accent-soft"
      >
        {t('research.copyCitation')}
        <span className="sr-only">: {entry.title}</span>
      </button>
      <p role="status" className="mt-1 text-sm text-slate-700">
        {status === 'copied' && t('research.copied')}
        {status === 'manual' && t('research.copyManual')}
      </p>
      {status === 'manual' && (
        <p lang="en" className="rounded bg-slate-100 p-2 text-sm break-words select-all">{text}</p>
      )}
    </div>
  )
}
