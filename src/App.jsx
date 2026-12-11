import { Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { routes, notFound } from './routes.jsx'
import BottomNav from './components/BottomNav.jsx'
import OfflineBanner from './components/OfflineBanner.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import PwaBootstrap from './components/PwaBootstrap.jsx'
import Onboarding from './components/Onboarding.jsx'
import ReminderWatcher from './components/ReminderWatcher.jsx'
import KeyboardShortcuts from './components/KeyboardShortcuts.jsx'

function wrap(r) {
  return (
    <Suspense fallback={<r.Skeleton />}>
      <div className="page-wrap"><r.Page /></div>
    </Suspense>
  )
}

export default function App() {
  const loc = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
    const m = document.getElementById('main')
    if (m && document.activeElement !== m && !document.querySelector('[role="dialog"]')) m.focus({ preventScroll: true })
  }, [loc.pathname])

  return (
    <>
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); const m = document.getElementById('main'); if (m) m.focus() }}>Skip to content</a>
      <PwaBootstrap />
      <ReminderWatcher />
      <KeyboardShortcuts />
      <OfflineBanner />
      <main id="main" tabIndex={-1} className="app-main">
        <ErrorBoundary key={loc.pathname}>
          <Routes location={loc}>
            {routes.map((r) => <Route key={r.path} path={r.path} element={wrap(r)} />)}
            <Route path="*" element={wrap(notFound)} />
          </Routes>
        </ErrorBoundary>
      </main>
      <BottomNav />
      <Onboarding />
    </>
  )
}
