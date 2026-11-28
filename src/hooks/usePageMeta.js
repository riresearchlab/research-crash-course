import { useEffect } from 'react'
import { useLocation } from 'react-router'
import site from '../data/site.json'
import { BASE_PATH } from '../utils/basePath.js'
import { LANGUAGES, pathInLanguage, pickText } from '../utils/lang.js'
import { useLang } from './useLang.js'

/** Finds a tag in <head>, or creates it the first time. */
function headTag(tag, attributes) {
  const selector = Object.entries(attributes).map(([name, value]) => `[${name}="${value}"]`).join('')
  let element = document.head.querySelector(`${tag}${selector}`)
  if (!element) {
    element = document.createElement(tag)
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value)
    document.head.appendChild(element)
  }
  return element
}

/**
 * Sets what search engines and shared links read, in the page language:
 * the tab title, the description, and the address of the page in each language.
 */
export function usePageMeta(title, description) {
  const lang = useLang()
  const { pathname } = useLocation()

  useEffect(() => {
    const lab = pickText(site.labName, lang).text
    const course = pickText(site.courseName, lang).text
    const fullTitle = title ? `${title} | ${lab}` : `${lab}: ${course}`
    const summary = description || pickText(site.description, lang).text
    const base = site.siteUrl || window.location.origin + BASE_PATH

    document.title = fullTitle
    headTag('meta', { name: 'description' }).setAttribute('content', summary)
    headTag('meta', { property: 'og:title' }).setAttribute('content', fullTitle)
    headTag('meta', { property: 'og:description' }).setAttribute('content', summary)
    headTag('link', { rel: 'canonical' }).setAttribute('href', base + pathname)
    for (const other of LANGUAGES) {
      headTag('link', { rel: 'alternate', hreflang: other }).setAttribute('href', base + pathInLanguage(pathname, other))
    }
  }, [title, description, lang, pathname])
}
