import { createContext, useContext } from 'react'
import { DEFAULT_LANGUAGE } from '../utils/lang.js'

/** The page language ("en" or "bn"), taken from the address bar. */
export const LanguageContext = createContext(DEFAULT_LANGUAGE)
export const useLang = () => useContext(LanguageContext)
