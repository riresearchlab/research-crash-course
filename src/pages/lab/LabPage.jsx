import { useTranslation } from 'react-i18next'
import PageHeader from '../../components/PageHeader.jsx'
import { usePageMeta } from '../../hooks/usePageMeta.js'

/** Shared frame for the Lab pages. titleKey is a key in the locale files. */
export default function LabPage({ titleKey, children }) {
  const { t } = useTranslation()
  usePageMeta(t(titleKey))

  return (
    <div className="max-w-3xl">
      <PageHeader title={t(titleKey)} />
      {children}
    </div>
  )
}
