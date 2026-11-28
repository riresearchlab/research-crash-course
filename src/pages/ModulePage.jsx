import { useParams } from 'react-router'
import Text from '../components/Text.jsx'
import PageHeader from '../components/PageHeader.jsx'
import Breadcrumbs from '../components/Breadcrumbs.jsx'
import SectionList from '../components/SectionList.jsx'
import ProgressBar from '../components/ProgressBar.jsx'
import NotFound from './NotFound.jsx'
import { useLang } from '../hooks/useLang.js'
import { usePageMeta } from '../hooks/usePageMeta.js'
import { findModule, sectionsOfModule } from '../utils/content.js'
import { pickText } from '../utils/lang.js'

function Module({ module }) {
  const lang = useLang()
  usePageMeta(pickText(module.title, lang).text, pickText(module.description, lang).text)

  return (
    <div className="max-w-3xl">
      <Breadcrumbs items={[{ label: module.title }]} />
      <PageHeader title={<Text value={module.title} />}>
        <Text value={module.description} as="p" className="mt-2 text-slate-700" />
      </PageHeader>
      <div className="mb-4">
        <ProgressBar sections={sectionsOfModule(module.id)} />
      </div>
      <SectionList sections={sectionsOfModule(module.id)} />
    </div>
  )
}

export default function ModulePage() {
  const module = findModule(useParams().moduleId)
  return module ? <Module module={module} /> : <NotFound />
}
