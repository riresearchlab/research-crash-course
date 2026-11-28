import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import LabPage from './LabPage.jsx'
import Text from '../../components/Text.jsx'
import Notice from '../../components/Notice.jsx'
import site from '../../data/site.json'
import { useLang } from '../../hooks/useLang.js'

export default function Join() {
  const lang = useLang()
  const { t } = useTranslation()

  return (
    <LabPage titleKey="nav.join">
      {site.join.en ? <Text value={site.join} as="p" className="whitespace-pre-line" /> : <Notice>{t('lab.noJoin')}</Notice>}
      <p className="mt-4">
        <Link to={`/${lang}/lab/faq#contact`} className="font-medium text-accent underline">
          {t('contact.title')}
        </Link>
      </p>
    </LabPage>
  )
}
