import Text from './Text.jsx'
import glossary from '../data/glossary.json'

/** The list of research terms from glossary.json. Terms stay in English. */
export default function Glossary() {
  return (
    <dl className="my-3 divide-y divide-slate-200 rounded-lg border border-slate-200">
      {glossary.map((item) => (
        <div key={item.id} id={item.id} className="p-3">
          <dt className="font-bold" lang="en">
            {item.term}
          </dt>
          <dd className="mt-1">
            <Text value={item.definition} />
          </dd>
        </div>
      ))}
    </dl>
  )
}
