import { Link } from 'react-router'
import { useTranslation } from 'react-i18next'
import Text from '../components/Text.jsx'
import PageHeader from '../components/PageHeader.jsx'
import Breadcrumbs from '../components/Breadcrumbs.jsx'
import Notice from '../components/Notice.jsx'
import { useLang } from '../hooks/useLang.js'
import { useLoad } from '../hooks/useLoad.js'
import { useProgress } from '../hooks/useProgress.js'
import { usePageMeta } from '../hooks/usePageMeta.js'
import { loadAllQuizzes } from '../utils/content.js'
import { formatNumber } from '../utils/lang.js'

/** All quizzes with the last score. Used by /quizzes and by its course section. */
export function QuizzesContent() {
  const lang = useLang()
  const { t } = useTranslation()
  const results = useProgress().quizzes
  const { loading, data, error } = useLoad('quizzes', loadAllQuizzes)
  usePageMeta(t('nav.quizzes'), t('quizzes.intro'))
  const number = (value) => formatNumber(value, lang)

  return (
    <div className="max-w-3xl">
      <PageHeader title={t('nav.quizzes')}>
        <p className="mt-2 text-slate-700">{t('quizzes.intro')}</p>
      </PageHeader>
      {loading && <p role="status">{t('common.loading')}</p>}
      {error && <Notice>{t('common.loadError')}</Notice>}
      {data && (
        <ul className="space-y-3">
          {data.map(({ quiz, section }) => {
            const result = results[quiz.id]
            return (
              <li key={quiz.id} className="rounded-lg border border-slate-300 p-4">
                <Link to={`/${lang}/sections/${section.id}#quiz`} className="font-bold text-accent underline underline-offset-2">
                  {number(section.number)}. <Text value={section.title} />
                </Link>
                <p className="mt-1 flex flex-wrap gap-x-4 text-sm text-slate-700">
                  <span>{t('quizzes.questions', { number: number(quiz.questions.length) })}</span>
                  <span>
                    {result
                      ? t('quiz.lastScore', { score: number(result.score), total: number(result.total) })
                      : t('quizzes.notTaken')}
                  </span>
                </p>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default function Quizzes() {
  const lang = useLang()
  const { t } = useTranslation()

  return (
    <>
      <Breadcrumbs items={[{ label: { [lang]: t('nav.quizzes') } }]} />
      <QuizzesContent />
    </>
  )
}
