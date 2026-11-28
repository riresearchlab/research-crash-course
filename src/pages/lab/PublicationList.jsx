import { useTranslation } from 'react-i18next'
import Notice from '../../components/Notice.jsx'
import publications from '../../data/publications.json'

export default function PublicationList() {
  const { t } = useTranslation()
  if (publications.length === 0) return <Notice>{t('lab.noPublications')}</Notice>

  return (
    <ul className="space-y-3">
      {publications.map((paper) => (
        // Titles, authors and venues stay in their original language.
        <li key={paper.id} lang="en" className="rounded-lg border border-slate-300 p-4">
          <h3 className="font-bold">
            {paper.url ? (
              <a href={paper.url} target="_blank" rel="noreferrer" className="text-accent underline">
                {paper.title}
              </a>
            ) : (
              paper.title
            )}
          </h3>
          <p className="text-sm text-slate-600">
            {[paper.authors.join(', '), paper.venue, paper.year].filter(Boolean).join(' · ')}
          </p>
        </li>
      ))}
    </ul>
  )
}
