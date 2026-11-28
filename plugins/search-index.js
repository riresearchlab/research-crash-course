// A small Vite plugin for search.
//
// It collects the searchable text of every section, Focus Area entry, FAQ,
// research lab and grant into one module, "virtual:search-index". The browser
// downloads it only when someone starts to search. It is rebuilt automatically
// from src/data.
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { buildDocuments } from './search-documents.js'

const NAME = 'virtual:search-index'
const RESOLVED = `\0${NAME}`

export default function searchIndex(folder = 'src/data') {
  const directory = path.resolve(folder)

  return {
    name: 'search-index',
    resolveId: (id) => (id === NAME ? RESOLVED : null),

    load(id) {
      if (id !== RESOLVED) return null
      const read = (file) => {
        try {
          return JSON.parse(readFileSync(path.join(directory, file), 'utf8'))
        } catch (error) {
          return this.error(`${folder}/${file} could not be read: ${error.message}`)
        }
      }
      const list = (name) => readdirSync(path.join(directory, name)).filter((file) => file.endsWith('.json'))
      const topics = read('focus/topics.json')
      const documents = buildDocuments({
        sections: list('sections').map((file) => read(`sections/${file}`)),
        focus: topics.flatMap((topic) => [
          { sectionId: topic.caseStudiesSection, kind: 'caseStudy', entries: read(`focus/${topic.id}/case-studies.json`) },
          { sectionId: topic.researchSection, kind: 'research', entries: read(`focus/${topic.id}/research.json`) },
        ]),
        faq: read('faq.json'),
        glossary: read('glossary.json'),
        labs: read('directory/labs.json'),
        grants: read('directory/grants.json'),
      })
      return `export default ${JSON.stringify(documents)}`
    },

    // While "npm run dev" is running, reload the page when content changes.
    configureServer(server) {
      server.watcher.on('all', (event, file) => {
        if (!file.startsWith(directory)) return
        const module = server.moduleGraph.getModuleById(RESOLVED)
        if (!module) return
        server.moduleGraph.invalidateModule(module)
        server.ws.send({ type: 'full-reload' })
      })
    },
  }
}
