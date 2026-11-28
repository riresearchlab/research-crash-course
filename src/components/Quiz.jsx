import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Text from './Text.jsx'
import { useLang } from '../hooks/useLang.js'
import { useProgress } from '../hooks/useProgress.js'
import { saveQuizResult } from '../utils/progressStore.js'
import { formatNumber } from '../utils/lang.js'

function optionClass(checked, isAnswer, isChosen) {
  if (checked && isAnswer) return 'border-emerald-700 bg-emerald-50'
  if (checked && isChosen) return 'border-red-700 bg-red-50'
  return checked ? 'border-slate-200' : 'cursor-pointer border-slate-300 hover:bg-accent-soft'
}

function Question({ name, question, number, chosen, checked, onChoose }) {
  const lang = useLang()
  const { t } = useTranslation()
  const correct = chosen === question.answer

  return (
    <li>
      <fieldset disabled={checked}>
        <legend className="mb-2 font-semibold">
          {formatNumber(number, lang)}. <Text value={question.question} />
        </legend>
        <div className="space-y-2">
          {question.options.map((option, index) => (
            <label
              key={index}
              className={`flex items-start gap-3 rounded-md border p-3 ${optionClass(checked, index === question.answer, index === chosen)}`}
            >
              <input
                type="radio"
                name={name}
                checked={chosen === index}
                onChange={() => onChoose(index)}
                className="mt-1.5 size-4 shrink-0 accent-accent"
              />
              <span className="min-w-0 flex-1">
                <Text value={option} />
                {checked && index === chosen && <span className="ml-2 text-sm font-bold">({t('quiz.yourAnswer')})</span>}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {checked && (
        <div className="mt-2 text-sm">
          <p className={`font-bold ${correct ? 'text-emerald-800' : 'text-red-800'}`}>
            <span aria-hidden="true">{correct ? '✓ ' : '✗ '}</span>
            {t(correct ? 'quiz.correct' : 'quiz.incorrect')}
          </p>
          {!correct && (
            <p>
              {t('quiz.correctAnswer')} <Text value={question.options[question.answer]} />
            </p>
          )}
          <Text value={question.explanation} as="p" className="mt-1 text-slate-700" />
        </div>
      )}
    </li>
  )
}

/**
 * A short self-check. The score stays in this browser: there is no certificate
 * and nothing is uploaded.
 */
export default function Quiz({ quiz }) {
  const lang = useLang()
  const { t } = useTranslation()
  const last = useProgress().quizzes[quiz.id]
  const [answers, setAnswers] = useState({}) // question position -> chosen option
  const [checked, setChecked] = useState(false)
  const [incomplete, setIncomplete] = useState(false)

  const total = quiz.questions.length
  const score = quiz.questions.filter((question, index) => answers[index] === question.answer).length
  const number = (value) => formatNumber(value, lang)

  function submit(event) {
    event.preventDefault()
    if (Object.keys(answers).length < total) return setIncomplete(true)
    setIncomplete(false)
    setChecked(true)
    saveQuizResult(quiz.id, score, total)
  }

  function retry() {
    setAnswers({})
    setChecked(false)
  }

  return (
    <form onSubmit={submit} noValidate>
      <p className="mb-4 text-sm text-slate-600">
        {t('quiz.intro')}
        {last && !checked && ` ${t('quiz.lastScore', { score: number(last.score), total: number(last.total) })}`}
      </p>
      <ol className="space-y-6">
        {quiz.questions.map((question, index) => (
          <Question
            key={index}
            name={`${quiz.id}-${index}`}
            question={question}
            number={index + 1}
            chosen={answers[index]}
            checked={checked}
            onChoose={(option) => setAnswers({ ...answers, [index]: option })}
          />
        ))}
      </ol>

      <p role="alert" className="mt-3 font-semibold text-red-800">
        {incomplete && Object.keys(answers).length < total ? t('quiz.answerAll') : ''}
      </p>
      <p role="status" className="mb-3 text-lg font-bold">
        {checked ? t('quiz.score', { score: number(score), total: number(total) }) : ''}
      </p>
      {checked ? (
        // "key" makes React create a new button, so this click cannot submit the form.
        <button key="retry" type="button" onClick={retry} className="rounded-md border border-accent px-5 py-2.5 font-semibold text-accent">
          {t('quiz.retry')}
        </button>
      ) : (
        <button key="check" type="submit" className="rounded-md bg-accent px-5 py-2.5 font-semibold text-white hover:bg-accent-dark">
          {t('quiz.check')}
        </button>
      )}
    </form>
  )
}
