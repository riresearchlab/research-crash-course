import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import sectionIndex from './plugins/section-index.js'
import searchIndex from './plugins/search-index.js'
import sitemap from './plugins/sitemap.js'

// Vite builds and serves the website. Docs: https://vite.dev/config/
export default defineConfig({
  plugins: [sectionIndex(), searchIndex(), react(), tailwindcss(), sitemap()],
})
