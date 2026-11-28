import { useTranslation } from 'react-i18next'
import LabPage from './LabPage.jsx'
import ProjectList from './ProjectList.jsx'
import PublicationList from './PublicationList.jsx'

/** Section 133 shows both lists together. */
export default function ProjectsAndPublications() {
  const { t } = useTranslation()

  return (
    <LabPage titleKey="nav.projectsAndPublications">
      <h2 className="mb-3 text-xl font-bold">{t('nav.projects')}</h2>
      <ProjectList />
      <h2 className="mt-8 mb-3 text-xl font-bold">{t('nav.publications')}</h2>
      <PublicationList />
    </LabPage>
  )
}
