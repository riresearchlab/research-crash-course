import { Navigate, Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import Home from './pages/Home.jsx'
import Roadmap from './pages/Roadmap.jsx'
import ModulePage from './pages/ModulePage.jsx'
import SectionPage from './pages/SectionPage.jsx'
import FocusHub from './pages/FocusHub.jsx'
import Resources from './pages/Resources.jsx'
import ResearchLibrary from './pages/ResearchLibrary.jsx'
import Search from './pages/Search.jsx'
import Progress from './pages/Progress.jsx'
import Quizzes from './pages/Quizzes.jsx'
import NotFound from './pages/NotFound.jsx'
import About from './pages/lab/About.jsx'
import Team from './pages/lab/Team.jsx'
import Projects from './pages/lab/Projects.jsx'
import Publications from './pages/lab/Publications.jsx'
import Blog from './pages/lab/Blog.jsx'
import Join from './pages/lab/Join.jsx'
import Faq from './pages/lab/Faq.jsx'
import { preferredLanguage } from './utils/lang.js'

// Every address starts with the language: /en/... or /bn/...
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to={`/${preferredLanguage()}`} replace />} />
      <Route path="/:lang" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="roadmap" element={<Roadmap />} />
        <Route path="modules/:moduleId" element={<ModulePage />} />
        <Route path="sections/:sectionId" element={<SectionPage />} />
        <Route path="focus/:topicId" element={<FocusHub />} />
        <Route path="resources" element={<Resources />} />
        <Route path="research" element={<ResearchLibrary />} />
        <Route path="search" element={<Search />} />
        <Route path="progress" element={<Progress />} />
        <Route path="quizzes" element={<Quizzes />} />
        <Route path="lab/about" element={<About />} />
        <Route path="lab/team" element={<Team />} />
        <Route path="lab/projects" element={<Projects />} />
        <Route path="lab/publications" element={<Publications />} />
        <Route path="lab/blog" element={<Blog />} />
        <Route path="lab/join" element={<Join />} />
        <Route path="lab/faq" element={<Faq />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
