import { useTranslation } from 'react-i18next'
import LabPage from './LabPage.jsx'
import Text from '../../components/Text.jsx'
import Notice from '../../components/Notice.jsx'
import posts from '../../data/blog.json'
import { useLang } from '../../hooks/useLang.js'
import { formatDate } from '../../utils/lang.js'

export default function Blog() {
  const lang = useLang()
  const { t } = useTranslation()
  const newestFirst = [...posts].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <LabPage titleKey="nav.blog">
      {posts.length === 0 && <Notice>{t('lab.noPosts')}</Notice>}
      <ul className="space-y-6">
        {newestFirst.map((post) => (
          <li key={post.id}>
            <article>
              <Text value={post.title} as="h2" className="text-xl font-bold" />
              <p className="text-sm text-slate-600">{formatDate(post.date, lang)}</p>
              <Text value={post.body} as="p" className="mt-2 whitespace-pre-line" />
            </article>
          </li>
        ))}
      </ul>
    </LabPage>
  )
}
