import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
// Fonts are bundled with the site: Inter for English, Noto Sans Bengali for Bangla.
import '@fontsource-variable/inter'
import '@fontsource-variable/noto-sans-bengali'
import './index.css'
import './i18n.js'
import App from './App.jsx'
import { BASE_PATH } from './utils/basePath.js'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={BASE_PATH || '/'}>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
