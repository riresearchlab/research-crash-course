import Text from './Text.jsx'

/** A normal table on wide screens; one card per row on phones. */
export default function Table({ block }) {
  return (
    <figure className="my-4">
      {/* Wide screens */}
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full border-collapse text-sm">
          <caption className="mb-2 text-left font-semibold">
            <Text value={block.caption} />
          </caption>
          <thead>
            <tr className="bg-slate-100">
              {block.headers.map((header, index) => (
                <th key={index} scope="col" className="border border-slate-300 p-2 text-left">
                  <Text value={header} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, index) => (
                  <td key={index} className="border border-slate-300 p-2 align-top">
                    <Text value={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Phones */}
      <div className="sm:hidden">
        <Text value={block.caption} as="p" className="mb-2 text-sm font-semibold" />
        <ul className="space-y-3">
          {block.rows.map((row, rowIndex) => (
            <li key={rowIndex} className="rounded-lg border border-slate-300 p-3">
              <dl className="space-y-2 text-sm">
                {row.map((cell, index) => (
                  <div key={index}>
                    <dt className="text-xs font-bold text-slate-600">
                      <Text value={block.headers[index]} />
                    </dt>
                    <dd>
                      <Text value={cell} />
                    </dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  )
}
