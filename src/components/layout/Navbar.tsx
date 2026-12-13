import { useState } from 'react'
import {
  Activity,
  BookOpen,
  Box,
  Cpu,
  GitBranch,
  GraduationCap,
  Home,
  Info,
  Menu,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react'
import { useSimulation } from '../../hooks/useSimulation'
import type { PageId } from '../../types/simulation'

const NAV_ITEMS: { id: PageId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'simulator', label: 'Simulator', icon: Activity },
  { id: 'visualization', label: '3D Visualization', icon: Box },
  { id: 'sequence', label: 'Safe Sequence', icon: GitBranch },
  { id: 'request', label: 'Resource Request', icon: Send },
  { id: 'practice', label: 'Practice', icon: GraduationCap },
  { id: 'about', label: 'About', icon: Info },
]

export function Navbar() {
  const { currentPage, navigate, appMode, setAppMode, safetyResult, hasChecked, validation } =
    useSimulation()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleNav = (id: PageId) => {
    navigate(id)
    setMobileOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 lg:px-6">
        {/* Brand */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-left transition-opacity hover:opacity-85"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-300 bg-sky-50">
            <Cpu className="h-5 w-5 text-sky-700" />
          </div>
          <div>
            <div className="font-display text-sm font-bold tracking-wider whitespace-nowrap text-slate-900 sm:text-base">
              BANKER&apos;S LAB
            </div>
            <div className="hidden text-xs font-medium tracking-wide text-sky-700 sm:block">
              Safe State Simulator
            </div>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 xl:flex" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = currentPage === item.id
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => handleNav(item.id)}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:outline-none ${
                  active
                    ? 'border border-sky-300 bg-sky-50 text-sky-800 shadow-sm'
                    : 'border border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {/* Live state pill */}
          <button
            type="button"
            onClick={() => handleNav('simulator')}
            title="Current system safety state"
            className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold sm:inline-flex ${
              !validation.valid
                ? 'border-amber-300 bg-amber-50 text-amber-800'
                : !hasChecked
                  ? 'border-sky-300 bg-sky-50 text-sky-800'
                  : safetyResult.isSafe
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                    : 'border-rose-300 bg-rose-50 text-rose-800'
            }`}
          >
            {!validation.valid ? (
              <>
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>INVALID</span>
              </>
            ) : !hasChecked ? (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span>READY TO CHECK</span>
              </>
            ) : safetyResult.isSafe ? (
              <>
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>SAFE</span>
              </>
            ) : (
              <>
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>UNSAFE</span>
              </>
            )}
          </button>

          {/* Beginner / Advanced Toggle */}
          <div
            className="flex items-center rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-xs"
            role="group"
            aria-label="Explanation Mode"
          >
            <button
              type="button"
              onClick={() => setAppMode('beginner')}
              className={`rounded-lg px-2.5 py-1 font-semibold transition-all ${
                appMode === 'beginner'
                  ? 'bg-white text-sky-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Beginner
            </button>
            <button
              type="button"
              onClick={() => setAppMode('advanced')}
              className={`rounded-lg px-2.5 py-1 font-semibold transition-all ${
                appMode === 'advanced'
                  ? 'bg-white text-blue-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Advanced
            </button>
          </div>

          {/* Mobile/Tablet Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 xl:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Tablet/Mobile Nav Drawer */}
      {mobileOpen && (
        <nav
          className="border-t border-slate-200 bg-white px-4 py-3 xl:hidden"
          aria-label="Mobile Navigation"
        >
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const active = currentPage === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-all ${
                    active
                      ? 'border-sky-300 bg-sky-50 text-sky-800'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              )
            })}
          </div>
        </nav>
      )}
    </header>
  )
}
