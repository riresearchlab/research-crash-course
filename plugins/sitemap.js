// A small Vite plugin that writes sitemap.xml and robots.txt during "npm run build".
//
// A sitemap needs the full web address of the site. It is taken from:
//   1. "siteUrl" in src/data/site.json, for example "https://example.com"
//   2. otherwise SITE_URL, which the GitHub Pages workflow provides
//   3. otherwise the address Vercel provides while building
// If none exists (a build on your own computer), no sitemap is written.
import { readFileSync } from 'node:fs'
import path from 'node:path'

const LANGUAGES = ['en', 'bn']
const PAGES = [
  '', 'roadmap', 'resources', 'research', 'quizzes',
  'lab/about', 'lab/team', 'lab/projects', 'lab/publications', 'lab/blog', 'lab/join', 'lab/faq',
]

const read = (file) => JSON.parse(readFileSync(path.resolve(file), 'utf8'))

function siteAddress() {
  const { siteUrl } = read('src/data/site.json')
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  return (siteUrl || process.env.SITE_URL || (vercel ? `https://${vercel}` : '')).replace(/\/+$/, '')
}

function buildSitemap(base) {
  const modules = read('src/data/modules.json')
  const topics = read('src/data/focus/topics.json')
  const pages = [
    ...PAGES,
    ...modules.map((module) => `modules/${module.id}`),
    ...modules.flatMap((module) => module.sections.map((id) => `sections/${id}`)),
    ...topics.map((topic) => `focus/${topic.id}`),
  ]
  const address = (lang, page) => `${base}/${lang}${page ? `/${page}` : ''}`

  const urls = pages.flatMap((page) =>
    LANGUAGES.map((lang) => {
      const alternates = LANGUAGES.map(
        (other) => `<xhtml:link rel="alternate" hreflang="${other}" href="${address(other, page)}"/>`,
      ).join('')
      return `  <url><loc>${address(lang, page)}</loc>${alternates}</url>`
    }),
  )

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n')
}

export default function sitemap() {
  return {
    name: 'sitemap',
    apply: 'build',
    generateBundle() {
      const base = siteAddress()
      const robots = ['User-agent: *', 'Allow: /']
      if (base) {
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: buildSitemap(base) })
        robots.push(`Sitemap: ${base}/sitemap.xml`)
      } else {
        this.warn('No sitemap.xml: add "siteUrl" to src/data/site.json (GitHub Pages and Vercel builds find it themselves).')
      }
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `${robots.join('\n')}\n` })
    },
  }
}
