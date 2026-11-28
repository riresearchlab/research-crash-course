import { useTranslation } from 'react-i18next'
import Text from '../../components/Text.jsx'
import Notice from '../../components/Notice.jsx'
import projects from '../../data/projects.json'

export default function ProjectList() {
  const { t } = useTranslation()
  if (projects.length === 0) return <Notice>{t('lab.noProjects')}</Notice>

  return (
    <ul className="space-y-3">
      {projects.map((project) => (
        <li key={project.id} className="rounded-lg border border-slate-300 p-4">
          <Text value={project.title} as="h3" className="font-bold" />
          <Text value={project.description} as="p" className="mt-1" />
          {project.url && (
            <a href={project.url} target="_blank" rel="noreferrer" className="text-sm text-accent underline">
              {t('lab.openProject')}
            </a>
          )}
        </li>
      ))}
    </ul>
  )
}
