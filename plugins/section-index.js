// A small Vite plugin.
//
// The menu needs the title and status of all sections, but downloading all
// full files up front would be slow. This plugin reads the section files and
// creates a tiny module, "virtual:section-index", with only those values and
// the kind of each section.
// It is rebuilt automatically, so you never edit an index by hand.
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

const NAME = 'virtual:section-index'
const RESOLVED = `\0${NAME}` // "\0" is Vite's convention for generated modules

export default function sectionIndex(folder = 'src/data/sections') {
  const directory = path.resolve(folder)

  return {
    name: 'section-index',
    resolveId: (id) => (id === NAME ? RESOLVED : null),

    load(id) {
      if (id !== RESOLVED) return null
      const index = {}
      for (const file of readdirSync(directory).filter((name) => name.endsWith('.json'))) {
        const fullPath = path.join(directory, file)
        let section
        try {
          section = JSON.parse(readFileSync(fullPath, 'utf8'))
        } catch (error) {
          this.error(`${folder}/${file} is not valid JSON: ${error.message}`)
        }
        const { title, status, kind } = section
        index[file.replace('.json', '')] = { title, status, kind }
      }
      return `export default ${JSON.stringify(index)}`
    },

    // While "npm run dev" is running, reload the page when a section file changes.
    configureServer(server) {
      server.watcher.on('all', (event, file) => {
        if (!file.startsWith(directory)) return
        const module = server.moduleGraph.getModuleById(RESOLVED)
        if (module) server.moduleGraph.invalidateModule(module)
        server.ws.send({ type: 'full-reload' })
      })
    },
  }
}
