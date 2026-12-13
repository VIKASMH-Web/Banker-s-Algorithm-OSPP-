import { Suspense, lazy } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Navbar } from './components/layout/Navbar'
import { SimulationProvider } from './hooks/useSimulation.tsx'
import { useSimulation } from './hooks/useSimulation'
import { HomePage } from './pages/HomePage'

const LearnPage = lazy(() => import('./pages/LearnPage').then((m) => ({ default: m.LearnPage })))
const SimulatorPage = lazy(() =>
  import('./pages/SimulatorPage').then((m) => ({ default: m.SimulatorPage }))
)
const Visualization3DPage = lazy(() =>
  import('./pages/Visualization3DPage').then((m) => ({ default: m.Visualization3DPage }))
)
const SafeSequencePage = lazy(() =>
  import('./pages/SafeSequencePage').then((m) => ({ default: m.SafeSequencePage }))
)
const ResourceRequestPage = lazy(() =>
  import('./pages/ResourceRequestPage').then((m) => ({ default: m.ResourceRequestPage }))
)
const PracticePage = lazy(() =>
  import('./pages/PracticePage').then((m) => ({ default: m.PracticePage }))
)
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })))

function PageFallback() {
  return (
    <div className="mx-auto flex max-w-[1440px] items-center justify-center px-4 py-24">
      <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-sky-800 shadow-sm">
        <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-sky-600" />
        <span>Loading laboratory module…</span>
      </div>
    </div>
  )
}

function PageRouter() {
  const { currentPage, prefersReducedMotion } = useSimulation()

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage />
      case 'learn':
        return <LearnPage />
      case 'simulator':
        return <SimulatorPage />
      case 'visualization':
        return <Visualization3DPage />
      case 'sequence':
        return <SafeSequencePage />
      case 'request':
        return <ResourceRequestPage />
      case 'practice':
        return <PracticePage />
      case 'about':
        return <AboutPage />
    }
  }

  return (
    <div className="lab-grid-bg flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            <Suspense fallback={<PageFallback />}>{renderPage()}</Suspense>
          </motion.div>
        </AnimatePresence>
      </main>
      <footer className="border-t border-slate-200 bg-white/90 px-4 py-4 text-center text-xs text-slate-600">
        BANKER&apos;S ALGORITHM — The Safe State Simulator · Understand Resource Allocation. Visualize
        Safety. Master Operating Systems.
      </footer>
    </div>
  )
}

export function App() {
  return (
    <SimulationProvider>
      <PageRouter />
    </SimulationProvider>
  )
}

export default App
