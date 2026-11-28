import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import Text from '../components/Text.jsx'
import PageHeader from '../components/PageHeader.jsx'
import ProgressBar from '../components/ProgressBar.jsx'
import site from '../data/site.json'
import { useLang } from '../hooks/useLang.js'
import { usePageMeta } from '../hooks/usePageMeta.js'
import { moduleList, sectionList, sectionsOfModule, topicList } from '../utils/content.js'
import { formatNumber, pickText } from '../utils/lang.js'

export default function Home() {
  const lang = useLang()
  const { t } = useTranslation()
  usePageMeta('', pickText(site.description, lang).text)
  const start = sectionList.find((section) => section.number === 3)
  const cardClass = 'block h-full rounded-lg border border-slate-300 p-4 hover:border-accent hover:bg-accent-soft'

  return (
    <div className="max-w-4xl">
      <section className="rounded-xl bg-accent-soft p-5 sm:p-8">
        <PageHeader title={<Text value={site.tagline} />}>
          <Text value={site.description} as="p" className="mt-3 text-lg text-slate-700" />
        </PageHeader>
        <div className="flex flex-wrap gap-3">
          {start && (
            <Link to={`/${lang}/sections/${start.id}`} className="rounded-md bg-accent px-5 py-2.5 font-semibold text-white hover:bg-accent-dark">
              {t('home.start')}
            </Link>
          )}
          <Link to={`/${lang}/roadmap`} className="rounded-md border border-accent bg-white px-5 py-2.5 font-semibold text-accent">
            {t('home.viewRoadmap')}
          </Link>
        </div>
      </section>

      <h2 className="mt-10 mb-1 text-xl font-bold">{t('home.modules')}</h2>
      <p className="mb-4 text-slate-600">
        {t('home.stats', { sections: formatNumber(sectionList.length, lang), modules: formatNumber(moduleList.length, lang) })}
      </p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {moduleList.map((module) => (
          <li key={module.id}>
            <Link to={`/${lang}/modules/${module.id}`} className={cardClass}>
              <Text value={module.title} className="block font-bold text-accent" />
              <Text value={module.description} className="mt-1 block text-sm text-slate-700" />
              <span className="mt-2 block text-xs text-slate-600">
                {t('common.sectionCount', { number: formatNumber(sectionsOfModule(module.id).length, lang) })}
              </span>
              <ProgressBar sections={sectionsOfModule(module.id)} hideWhenEmpty />
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mt-10 mb-4 text-xl font-bold">{t('home.focusAreas')}</h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {topicList.map((topic) => (
          <li key={topic.id}>
            <Link to={`/${lang}/focus/${topic.id}`} className={cardClass}>
              <Text value={topic.title} className="block font-bold text-accent" />
              <Text value={topic.description} className="mt-1 block text-sm text-slate-700" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
