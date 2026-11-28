import { useTranslation } from 'react-i18next'
import LabPage from './LabPage.jsx'
import Text from '../../components/Text.jsx'
import Notice from '../../components/Notice.jsx'
import team from '../../data/team.json'

export default function Team() {
  const { t } = useTranslation()

  return (
    <LabPage titleKey="nav.team">
      {team.length === 0 && <Notice>{t('lab.noTeam')}</Notice>}
      <ul className="grid gap-3 sm:grid-cols-2">
        {team.map((member) => (
          <li key={member.id} className="rounded-lg border border-slate-300 p-4">
            <h2 className="font-bold" lang="en">{member.name}</h2>
            <Text value={member.role} as="p" className="text-sm text-slate-600" />
            <Text value={member.bio} as="p" className="mt-2 text-sm" />
            {member.url && (
              <a href={member.url} target="_blank" rel="noreferrer" className="text-sm text-accent underline">
                {t('lab.profile')}
              </a>
            )}
          </li>
        ))}
      </ul>
    </LabPage>
  )
}
