/** A plain boxed message, for example "this content is coming soon". */
export default function Notice({ children }) {
  return <div className="my-4 rounded-lg border border-dashed border-slate-400 bg-slate-50 p-4 text-slate-700">{children}</div>
}
