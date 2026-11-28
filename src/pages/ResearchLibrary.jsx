import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import PageHeader from '../components/PageHeader.jsx'
import Breadcrumbs from '../components/Breadcrumbs.jsx'
import Notice from '../components/Notice.jsx'
import ResearchCard from '../components/ResearchCard.jsx'
import ResearchFilters, { FilterSelect } from '../components/ResearchFilters.jsx'
import { useLang } from '../hooks/useLang.js'
import { useLoad } from '../hooks/useLoad.js'
import { usePageMeta } from '../hooks/usePageMeta.js'
import { useResearchFilter } from '../hooks/useResearchFilter.js'
import { loadAllResearch, topicList } from '../utils/content.js'
import { pickText } from '../utils/lang.js'

function Library({ entries }) {
  const lang = useLang()
  const { t } = useTranslation()
  const [topic, setTopic] = useState('')
  const filter = useResearchFilter(topic ? entries.filter((entry) => entry.topic === topic) : entries)
  const topics = [
    { value: '', label: t('research.allTopics') },
    ...topicList.map((item) => ({ value: item.id, label: pickText(item.title, lang).text })),
  ]

  function chooseTopic(value) {
    setTopic(value)
    filter.setYear('') // the new topic may not have papers from the chosen year
  }

  return (
    <>
      <ResearchFilters filter={filter}>
        <FilterSelect label={t('research.filterTopic')} value={topic} onChange={chooseTopic} options={topics} />
      </ResearchFilters>
      {filter.visible.length === 0 && <Notice>{t('research.noMatch')}</Notice>}
      {filter.visible.map((entry, index) => (
        <ResearchCard key={entry.id} entry={entry} number={index + 1} />
      ))}
    </>
  )
}

/** Every research entry of every Focus Area on one page, with filters. */
export default function ResearchLibrary() {
  const lang = useLang()
  const { t } = useTranslation()
  usePageMeta(t('research.libraryTitle'), t('research.libraryIntro'))
  const { loading, data, error } = useLoad('research', loadAllResearch)

  return (
    <div className="max-w-3xl">
      <Breadcrumbs items={[{ label: { [lang]: t('research.libraryTitle') } }]} />
      <PageHeader title={t('research.libraryTitle')}>
        <p className="mt-2 text-slate-700">{t('research.libraryIntro')}</p>
      </PageHeader>
      <Notice>{t('research.notice')}</Notice>
      {loading && <p role="status">{t('common.loading')}</p>}
      {error && <Notice>{t('common.loadError')}</Notice>}
      {data && <Library entries={data} />}
    </div>
  )
}
