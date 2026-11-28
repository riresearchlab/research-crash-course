/** The title area at the top of a page. */
export default function PageHeader({ title, children }) {
  return (
    <header className="mb-6">
      <h1 className="text-2xl font-bold text-balance sm:text-3xl">{title}</h1>
      {children}
    </header>
  )
}
