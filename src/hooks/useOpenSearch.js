import { createContext, useContext } from 'react'

// Layout.jsx provides the function that opens the search popup.
export const SearchContext = createContext(() => {})

export const useOpenSearch = () => useContext(SearchContext)
