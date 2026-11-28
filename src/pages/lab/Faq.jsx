import { useEffect } from 'react'
import { useLocation } from 'react-router'
import { useTranslation } from 'react-i18next'
import LabPage from './LabPage.jsx'
import Text from '../../components/Text.jsx'
import Notice from '../../components/Notice.jsx'
import faq from '../../data/faq.json'
import site from '../../data/site.json'

/** Frequently asked questions and the email contact (no form, no server). */
export default function Faq() {
  const { t } = useTranslation()
  const { hash } = useLocation()

  // "#contact" or "#faq-..." in the address (for example from search results).
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash])

  return (
    <LabPage titleKey="nav.faq">
      <div className="space-y-2">
        {faq.map((item) => (
          <details
            key={item.id}
            id={item.id}
            open={hash === `#${item.id}` || undefined}
            className="rounded-lg border border-slate-300 p-3"
          >
            <summary className="cursor-pointer font-semibold">
              <Text value={item.question} />
            </summary>
            <Text value={item.answer} as="p" className="mt-2" />
          </details>
        ))}
      </div>

      <h2 id="contact" className="mt-8 mb-2 text-xl font-bold">{t('contact.title')}</h2>
      {site.email ? (
        <p>
          {t('contact.text')}{' '}
          <a href={`mailto:${site.email}`} className="font-medium text-accent underline" lang="en">
            {site.email}
          </a>
        </p>
      ) : (
        <Notice>{t('contact.missing')}</Notice>
      )}
      {site.links.length > 0 && (
        <ul className="mt-3 list-disc pl-6">
          {site.links.map((link) => (
            <li key={link.url}>
              <a href={link.url} target="_blank" rel="noreferrer" className="text-accent underline">
                <Text value={link.label} />
              </a>
            </li>
          ))}
        </ul>
      )}
    </LabPage>
  )
}
