import { useTranslation } from 'react-i18next'
import LabPage from './LabPage.jsx'
import Text from '../../components/Text.jsx'
import site from '../../data/site.json'

export default function About() {
  const { t } = useTranslation()

  return (
    <LabPage titleKey="nav.about">
      <Text value={site.about} as="p" className="my-3" />
      <h2 className="mt-6 mb-1 text-xl font-bold">{t('about.audience')}</h2>
      <Text value={site.audience} as="p" />
    </LabPage>
  )
}
