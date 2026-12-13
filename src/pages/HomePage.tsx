import { motion } from 'framer-motion'
import {
  Activity,
  ArrowRight,
  BookOpen,
  Box,
  Cpu,
  GitBranch,
  GraduationCap,
  Play,
  Send,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react'
import { GlassCard, StatusBadge } from '../components/common/UI'
import { useSimulation } from '../hooks/useSimulation'
import { HeroScene } from '../three/HeroScene'

export function HomePage() {
  const { navigate, loadPreset, startPlayback, safetyResult, appMode } = useSimulation()

  const handleExploreDemo = () => {
    loadPreset('classic-safe')
    startPlayback()
    navigate('visualization')
  }

  const features = [
    {
      title: 'Interactive Matrix Lab',
      desc: 'Add processes and resources dynamically, toggle Total vs Available mode, and calculate Need automatically.',
      icon: Activity,
      page: 'simulator' as const,
    },
    {
      title: 'Real-Time 3D OS Scene',
      desc: 'Watch resource cubes flow from the central pool to 3D process nodes and return safely upon process completion.',
      icon: Box,
      page: 'visualization' as const,
    },
    {
      title: 'Step-by-Step Replay',
      desc: 'Inspect Work, Need, Finish, and plain-language eligibility checks forward or backward without mutating input data.',
      icon: GitBranch,
      page: 'sequence' as const,
    },
    {
      title: '6-Stage Request Tester',
      desc: 'Submit live process requests and watch tentative copies grant safe requests or roll back unsafe allocations.',
      icon: Send,
      page: 'request' as const,
    },
    {
      title: 'Bank Analogy Guide',
      desc: 'Understand OS deadlock avoidance from scratch using customers, credit limits, and a cautious banker.',
      icon: BookOpen,
      page: 'learn' as const,
    },
    {
      title: 'Practice & Quiz Arena',
      desc: 'Test your intuition with generated scenarios, Need challenges, and replay-verified Safe Sequence puzzles.',
      icon: GraduationCap,
      page: 'practice' as const,
    },
  ]

  return (
    <div className="mx-auto max-w-[1440px] space-y-12 px-4 py-8 lg:px-6 lg:py-12">
      {/* Hero Section */}
      <section className="grid items-center gap-8 lg:grid-cols-12">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="space-y-6 lg:col-span-6"
        >
          <StatusBadge tone="info">
            <Cpu className="h-3.5 w-3.5" />
            <span>OS Deadlock Avoidance Laboratory</span>
          </StatusBadge>

          <div className="space-y-3">
            <h1 className="font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              BANKER&apos;S <span className="text-sky-700">ALGORITHM</span>
            </h1>
            <p className="font-display text-xl font-semibold text-slate-700 sm:text-2xl">
              The Safe State Simulator
            </p>
            <p className="max-w-[60ch] text-base leading-relaxed text-slate-700">
              {appMode === 'beginner'
                ? 'Understand Resource Allocation. Visualize Safety. Master Operating Systems. Before an operating system hands out scarce memory, CPU cores, or devices, Dijkstra’s Banker’s Algorithm verifies every process can finish—avoiding deadlock before it starts.'
                : 'Understand Resource Allocation. Visualize Safety. Master Operating Systems. Simulate Edsger Dijkstra’s deadlock avoidance protocol using Allocation, Maximum, Need, and Available matrices with deterministic safety verification and 3D state playback.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('simulator')}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-700 px-5 py-3 text-sm font-bold text-white shadow-md shadow-slate-900/15 transition-colors hover:bg-sky-800 focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:outline-none"
            >
              <Play className="h-4 w-4" />
              <span>Start Simulation</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('learn')}
              className="inline-flex items-center gap-2 rounded-xl border border-sky-300 bg-sky-50 px-5 py-3 text-sm font-semibold text-sky-900 transition-colors hover:bg-sky-100"
            >
              <BookOpen className="h-4 w-4" />
              <span>Learn the Algorithm</span>
            </button>

            <button
              type="button"
              onClick={handleExploreDemo}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:border-sky-400 hover:bg-slate-50"
            >
              <Box className="h-4 w-4 text-sky-700" />
              <span>Explore Demo</span>
            </button>
          </div>

          {/* Live state summary pill */}
          <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-700 shadow-sm">
            <span className="font-semibold text-sky-700">Active Loaded State:</span>
            <span className="font-mono font-medium">
              {safetyResult.isSafe
                ? `SAFE (${safetyResult.safeSequenceNames.join(' -> ')})`
                : 'UNSAFE'}
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="lg:col-span-6"
        >
          <HeroScene />
        </motion.div>
      </section>

      {/* Safe vs Unsafe Explanation */}
      <section className="grid gap-6 md:grid-cols-2">
        <GlassCard className="border-emerald-300 bg-emerald-50/60 p-6">
          <div className="mb-3 flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-700" />
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                What is a Safe State?
              </h2>
              <p className="text-xs font-semibold text-emerald-800">
                Guaranteed Deadlock-Free Execution Order
              </p>
            </div>
          </div>
          <p className="max-w-[62ch] text-sm leading-relaxed text-slate-700">
            A state is <strong className="text-emerald-800">SAFE</strong> if there exists at least
            one execution order (a <strong className="text-slate-900">Safe Sequence</strong>) where
            every process can acquire its remaining maximum resources, finish, and return everything
            it holds to the pool for the next process.
          </p>
        </GlassCard>

        <GlassCard className="border-rose-300 bg-rose-50/55 p-6">
          <div className="mb-3 flex items-center gap-2.5">
            <ShieldAlert className="h-5 w-5 shrink-0 text-rose-700" />
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                What is an Unsafe State?
              </h2>
              <p className="text-xs font-semibold text-amber-800">
                Deadlock Is Possible — Not Yet Guaranteed
              </p>
            </div>
          </div>
          <p className="max-w-[62ch] text-sm leading-relaxed text-slate-700">
            An <strong className="text-rose-800">UNSAFE</strong> state does{' '}
            <strong className="text-slate-900">not</strong> mean deadlock has already occurred. It
            means the OS can no longer guarantee all processes will finish if every process requests
            its full maximum limit. The Banker&apos;s Algorithm avoids entering unsafe states.
          </p>
        </GlassCard>
      </section>

      {/* Feature Highlights */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Inside the Simulator Laboratory
            </h2>
            <p className="text-sm text-slate-600">
              Every visual, timeline, and 3D node is powered directly by the verified safety engine.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feat) => {
            const Icon = feat.icon
            return (
              <button
                key={feat.title}
                type="button"
                onClick={() => navigate(feat.page)}
                className="text-left focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:outline-none"
              >
                <GlassCard hover className="flex h-full flex-col justify-between p-5">
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2.5">
                      <Icon className="h-5 w-5 shrink-0 text-sky-700" />
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {feat.title}
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-600">{feat.desc}</p>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-sky-700">
                    <span>Open module</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                </GlassCard>
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
