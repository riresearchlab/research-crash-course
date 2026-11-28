import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import sectionIndex from './plugins/section-index.js'
import searchIndex from './plugins/search-index.js'
import sitemap from './plugins/sitemap.js'

// GitHub Pages serves the site from a sub-folder; deploy.yml passes it as BASE_PATH.
// Without BASE_PATH (your computer, Vercel) the site is at the top: "/".
const base = `${(process.env.BASE_PATH ?? '').replace(/\/+$/, '')}/`

// Vite builds and serves the website. Docs: https://vite.dev/config/
export default defineConfig({
  base,
  plugins: [sectionIndex(), searchIndex(), react(), tailwindcss(), sitemap()],
})
