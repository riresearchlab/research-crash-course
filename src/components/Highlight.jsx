import { highlight } from '../utils/searchText.js'

/** Shows a text with the words that matched the search marked. */
export default function Highlight({ text, marks, className = 'rounded-sm bg-amber-200 text-slate-900' }) {
  return highlight(text, marks).map((piece, index) =>
    piece.mark ? (
      <mark key={index} className={className}>
        {piece.text}
      </mark>
    ) : (
      piece.text
    ),
  )
}
