import { useState } from 'react'
import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import Text from '../components/Text.jsx'
import PageHeader from '../components/PageHeader.jsx'
import Breadcrumbs from '../components/Breadcrumbs.jsx'
import SectionList from '../components/SectionList.jsx'
import ProgressBar from '../components/ProgressBar.jsx'
import Notice from '../components/Notice.jsx'
import { useLang } from '../hooks/useLang.js'
import { useProgress } from '../hooks/useProgress.js'
import { usePageMeta } from '../hooks/usePageMeta.js'
import { canComplete, isStudySection, moduleList, sectionList, sectionsOfModule } from '../utils/content.js'
import { canSaveProgress, resetProgress } from '../utils/progressStore.js'

function SavedList({ title, sections, empty }) {
  return (
    <section className="mt-8">
      <h2 className="mb-3 text-xl font-bold">{title}</h2>
      {sections.length > 0 ? <SectionList sections={sections} /> : <p className="text-slate-700">{empty}</p>}
    </section>
  )
}

/** Deleting asks for a second click, so progress is not lost by accident. */
function Reset() {
  const { t } = useTranslation()
  const [step, setStep] = useState('start') // start -> confirm -> done
  const button = 'rounded-md border px-4 py-2 text-sm font-semibold'

  return (
    <section className="mt-10 border-t border-slate-200 pt-6">
      {step === 'confirm' ? (
        <div role="group" aria-labelledby="reset-question">
          <p id="reset-question" className="mb-3 font-semibold">
            {t('progress.resetQuestion')}
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                resetProgress()
                setStep('done')
              }}
              className={`${button} border-red-800 bg-red-800 text-white`}
            >
              {t('progress.resetConfirm')}
            </button>
            <button type="button" autoFocus onClick={() => setStep('start')} className={`${button} border-slate-400`}>
              {t('progress.resetCancel')}
            </button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setStep('confirm')} className={`${button} border-red-800 text-red-800`}>
          {t('progress.reset')}
        </button>
      )}
      <p role="status" className="mt-2 text-sm">
        {step === 'done' ? t('progress.resetDone') : ''}
      </p>
    </section>
  )
}

/** The Progress Tracker. Used by /progress and by its section in the course. */
export function ProgressContent() {
  const lang = useLang()
  const { t } = useTranslation()
  const { completed, bookmarks } = useProgress()
  const [canSave] = useState(canSaveProgress)
  usePageMeta(t('progress.title'), t('progress.intro'))

  return (
    <div className="max-w-3xl">
      <PageHeader title={t('progress.title')}>
        <p className="mt-2 text-slate-700">{t('progress.intro')}</p>
      </PageHeader>
      {!canSave && <Notice>{t('progress.cannotSave')}</Notice>}

      <div className="rounded-lg bg-accent-soft p-4">
        <ProgressBar sections={sectionList} />
      </div>

      <h2 className="mt-8 mb-3 text-xl font-bold">{t('progress.byModule')}</h2>
      <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200">
        {moduleList.map((module) => (
          <li key={module.id} className="p-3">
            <Link to={`/${lang}/modules/${module.id}`} className="font-semibold text-accent underline underline-offset-2">
              <Text value={module.title} />
            </Link>
            <ProgressBar sections={sectionsOfModule(module.id)} />
          </li>
        ))}
      </ul>

      <SavedList
        title={t('progress.bookmarks')}
        empty={t('progress.noBookmarks')}
        sections={sectionList.filter((section) => isStudySection(section) && bookmarks.includes(section.id))}
      />
      <SavedList
        title={t('progress.completed')}
        empty={t('progress.noCompleted')}
        sections={sectionList.filter((section) => canComplete(section) && completed.includes(section.id))}
      />
      <p className="mt-8">
        <Link to={`/${lang}/quizzes`} className="font-semibold text-accent underline underline-offset-2">
          {t('progress.seeQuizzes')}
        </Link>
      </p>
      <Reset />
    </div>
  )
}

export default function Progress() {
  const lang = useLang()
  const { t } = useTranslation()

  return (
    <>
      <Breadcrumbs items={[{ label: { [lang]: t('nav.progress') } }]} />
      <ProgressContent />
    </>
  )
}
