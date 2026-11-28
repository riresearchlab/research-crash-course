import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import Text from '../components/Text.jsx'
import PageHeader from '../components/PageHeader.jsx'
import Breadcrumbs from '../components/Breadcrumbs.jsx'
import SectionList from '../components/SectionList.jsx'
import { useLang } from '../hooks/useLang.js'
import { usePageMeta } from '../hooks/usePageMeta.js'
import { moduleList, sectionsOfModule } from '../utils/content.js'
import { formatNumber } from '../utils/lang.js'

export default function Roadmap() {
  const lang = useLang()
  const { t } = useTranslation()
  usePageMeta(t('nav.roadmap'), t('roadmap.intro'))

  return (
    <div className="max-w-3xl">
      <Breadcrumbs items={[{ label: { [lang]: t('nav.roadmap') } }]} />
      <PageHeader title={t('nav.roadmap')}>
        <p className="mt-2 text-slate-700">{t('roadmap.intro')}</p>
      </PageHeader>
      <ol className="space-y-8">
        {moduleList.map((module, index) => (
          <li key={module.id}>
            <h2 className="text-xl font-bold">
              <Link to={`/${lang}/modules/${module.id}`} className="hover:underline">
                {formatNumber(index + 1, lang)}. <Text value={module.title} />
              </Link>
            </h2>
            <Text value={module.description} as="p" className="mt-1 mb-3 text-slate-700" />
            <SectionList sections={sectionsOfModule(module.id)} />
          </li>
        ))}
      </ol>
    </div>
  )
}
