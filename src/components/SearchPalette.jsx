import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import PaletteSearch from './PaletteSearch.jsx'

/**
 * The search popup. It opens over the current page, so the reader does not lose
 * their place. The browser's <dialog> element keeps keyboard focus inside it
 * and closes it with the Escape key.
 */
export default function SearchPalette({ open, onClose }) {
  const { t } = useTranslation()
  const ref = useRef(null)
  // Nothing is loaded before the first use; afterwards the last search is kept.
  const [used, setUsed] = useState(false)
  if (open && !used) setUsed(true)

  useEffect(() => {
    const dialog = ref.current
    if (!open) {
      if (dialog.open) dialog.close()
      return undefined
    }
    if (!dialog.open) dialog.showModal()
    // Select the last search, so that typing replaces it.
    dialog.querySelector('input').select()
    document.body.style.overflow = 'hidden' // stop the page behind from scrolling
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      // A click on the dark area outside the popup closes it.
      onClick={(event) => event.target === ref.current && onClose()}
      aria-label={t('search.label')}
      className="mx-auto mt-3 mb-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-2xl overflow-hidden rounded-xl border border-slate-300 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-900/40 backdrop:backdrop-blur-sm sm:mt-[12vh] sm:max-h-[70vh]"
    >
      {used && <PaletteSearch open={open} onClose={onClose} />}
    </dialog>
  )
}
