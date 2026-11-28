import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import NavTree from './NavTree.jsx'

/**
 * Slide-out menu for phones. The browser's <dialog> element keeps keyboard
 * focus inside the menu and closes it with the Escape key.
 */
export default function MobileMenu({ open, onClose }) {
  const { t } = useTranslation()
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
    // Stop the page behind the menu from scrolling.
    document.body.style.overflow = open ? 'hidden' : ''
  }, [open])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      // A click on the dark area outside the panel closes the menu.
      onClick={(event) => event.target === ref.current && onClose()}
      aria-label={t('nav.menu')}
      className="m-0 h-dvh max-h-none w-80 max-w-[85vw] bg-white p-0 text-slate-900 backdrop:bg-slate-900/50"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 p-3">
          <span className="font-bold">{t('nav.menu')}</span>
          <button type="button" onClick={onClose} className="rounded-md border border-slate-300 px-3 py-1.5 text-sm">
            {t('nav.closeMenu')}
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-3">{open && <NavTree label={t('nav.menu')} />}</div>
      </div>
    </dialog>
  )
}
