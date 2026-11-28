import { useTranslation } from 'react-i18next'
import Text from './Text.jsx'

function Links({ items }) {
  return (
    <ul className="space-y-1 text-sm">
      {items.map((item) => (
        <li key={item.id}>
          <a href={`#${item.id}`} className="block py-0.5 text-slate-700 hover:text-accent hover:underline">
            <Text value={item.title} />
          </a>
        </li>
      ))}
    </ul>
  )
}

/** "On this page": a foldable box on small screens, a side column on wide ones. */
export default function TableOfContents({ items, variant }) {
  const { t } = useTranslation()
  if (items.length === 0) return null

  if (variant === 'side') {
    return (
      <div className="sticky top-24 hidden max-h-[calc(100vh-7rem)] w-56 shrink-0 self-start overflow-y-auto xl:block">
        <nav aria-label={t('section.onThisPage')}>
          <h2 className="mb-2 text-sm font-bold">{t('section.onThisPage')}</h2>
          <Links items={items} />
        </nav>
      </div>
    )
  }

  return (
    <details className="mb-6 rounded-lg border border-slate-200 bg-slate-50 p-3 xl:hidden">
      <summary className="cursor-pointer text-sm font-bold">{t('section.onThisPage')}</summary>
      <nav aria-label={t('section.onThisPage')} className="mt-2">
        <Links items={items} />
      </nav>
    </details>
  )
}
