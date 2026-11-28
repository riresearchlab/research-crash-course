// Interface text (buttons, labels, messages) lives in src/locales/*.json.
// Lesson content lives in src/data and uses { "en": "...", "bn": "..." } fields.
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import bn from './locales/bn.json'
import { BASE_PATH } from './utils/basePath.js'
import { languageFromPath } from './utils/lang.js'

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, bn: { translation: bn } },
  lng: languageFromPath(window.location.pathname.slice(BASE_PATH.length)),
  fallbackLng: 'en',
  returnEmptyString: false, // an empty Bangla string falls back to English
  interpolation: { escapeValue: false }, // React already escapes text
})

export default i18n
