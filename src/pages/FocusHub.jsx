import { Link, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import Text from '../components/Text.jsx'
import PageHeader from '../components/PageHeader.jsx'
import Breadcrumbs from '../components/Breadcrumbs.jsx'
import NotFound from './NotFound.jsx'
import { useLang } from '../hooks/useLang.js'
import { usePageMeta } from '../hooks/usePageMeta.js'
import { findModule, findSection, findTopic } from '../utils/content.js'
import { pickText } from '../utils/lang.js'

function Hub({ topic }) {
  const lang = useLang()
  const { t } = useTranslation()
  usePageMeta(pickText(topic.title, lang).text, pickText(topic.description, lang).text)
  const focusModule = findModule('focus-areas')
  const sections = [topic.caseStudiesSection, topic.researchSection].map(findSection).filter(Boolean)

  return (
    <div className="max-w-3xl">
      <Breadcrumbs items={[{ label: focusModule.title, to: `modules/${focusModule.id}` }, { label: topic.title }]} />
      <PageHeader title={<Text value={topic.title} />}>
        <Text value={topic.description} as="p" className="mt-2 text-slate-700" />
      </PageHeader>
      <ul className="grid gap-3 sm:grid-cols-2">
        {sections.map((section) => (
          <li key={section.id}>
            <Link
              to={`/${lang}/sections/${section.id}`}
              className="block h-full rounded-lg border border-slate-300 p-4 hover:border-accent hover:bg-accent-soft"
            >
              <Text value={section.title} className="font-bold text-accent" />
              <span className="mt-2 block text-sm text-slate-600">{t('focus.open')}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6">
        <Link to={`/${lang}/research`} className="font-medium text-accent underline underline-offset-2">
          {t('research.openLibrary')}
        </Link>
      </p>
    </div>
  )
}

export default function FocusHub() {
  const topic = findTopic(useParams().topicId)
  return topic ? <Hub topic={topic} /> : <NotFound />
}
