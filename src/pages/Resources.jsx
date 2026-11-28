import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import Text from '../components/Text.jsx'
import PageHeader from '../components/PageHeader.jsx'
import Breadcrumbs from '../components/Breadcrumbs.jsx'
import SectionList from '../components/SectionList.jsx'
import resources from '../data/resources.json'
import { useLang } from '../hooks/useLang.js'
import { usePageMeta } from '../hooks/usePageMeta.js'
import { publicFile } from '../utils/basePath.js'
import { sectionList } from '../utils/content.js'

// Related lessons listed on this page, by section number: glossary, templates, checklists.
const RELATED_NUMBERS = [10, 125, 126]

export default function Resources() {
  const lang = useLang()
  const { t } = useTranslation()
  usePageMeta(t('nav.resources'), t('resources.intro'))

  return (
    <div className="max-w-3xl">
      <Breadcrumbs items={[{ label: { [lang]: t('nav.resources') } }]} />
      <PageHeader title={t('nav.resources')}>
        <p className="mt-2 text-slate-700">{t('resources.intro')}</p>
      </PageHeader>

      <h2 className="mb-3 text-xl font-bold">{t('resources.downloads')}</h2>
      <ul className="space-y-3">
        {resources.map((item) => (
          <li key={item.id} className="rounded-lg border border-slate-300 p-4">
            <Text value={item.title} as="h3" className="font-bold" />
            <Text value={item.description} as="p" className="text-sm text-slate-700" />
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              <a href={publicFile(item.file)} download className="font-semibold text-accent underline underline-offset-2">
                {t('resources.download')}
              </a>
              <Link to={`/${lang}/sections/${item.section}`} className="text-accent underline underline-offset-2">
                {t('resources.relatedLesson')}
              </Link>
            </div>
          </li>
        ))}
      </ul>

      <h2 className="mt-8 mb-3 text-xl font-bold">{t('research.libraryTitle')}</h2>
      <p>
        <Link to={`/${lang}/research`} className="font-medium text-accent underline underline-offset-2">
          {t('research.openLibrary')}
        </Link>
      </p>

      <h2 className="mt-8 mb-3 text-xl font-bold">{t('resources.more')}</h2>
      <SectionList sections={sectionList.filter((section) => RELATED_NUMBERS.includes(section.number))} />
    </div>
  )
}
