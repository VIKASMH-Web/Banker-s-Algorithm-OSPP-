import { BookOpen, Layers, ShieldAlert, ShieldCheck } from 'lucide-react'
import { GlassCard } from '../components/common/UI'
import { useSimulation } from '../hooks/useSimulation'

export function AboutPage() {
  const { navigate } = useSimulation()

  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-8 lg:px-6">
      <div className="space-y-2">
        <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">
          Banker&apos;s Algorithm — OS Deadlock Avoidance Lab
        </h1>
        <p className="max-w-[65ch] text-sm leading-relaxed text-slate-700 sm:text-base">
          Designed for operating systems students, instructors, and curious learners to bridge the
          gap between static textbook matrices and live resource allocation dynamics.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <GlassCard className="space-y-3 p-6">
          <div className="flex items-center gap-2 text-sky-700">
            <BookOpen className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Historical Background (Dijkstra, 1965)
            </h2>
          </div>
          <p className="max-w-[62ch] text-sm leading-relaxed text-slate-700">
            Edsger W. Dijkstra introduced the Banker&apos;s Algorithm in 1965 for the THE
            multiprogramming operating system. The algorithm prevents deadlock by refusing any
            resource allocation that would push the system out of a guaranteed safe state—much like a
            cautious banker ensuring enough reserve cash remains so every customer can eventually
            complete their project and repay their loan.
          </p>
        </GlassCard>

        <GlassCard className="space-y-3 p-6">
          <div className="flex items-center gap-2 text-amber-700">
            <ShieldAlert className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Crucial Distinction: Unsafe ≠ Deadlock
            </h2>
          </div>
          <p className="max-w-[62ch] text-sm leading-relaxed text-slate-700">
            Every deadlocked state is unsafe, but <strong>not every unsafe state is deadlocked</strong>.
            An unsafe state means the operating system has lost its guarantee of safety: if the
            processes actually request up to their declared Maximum limits, a deadlock will occur. If
            some process finishes early without requesting its maximum, the system might still
            recover.
          </p>
        </GlassCard>
      </div>

      <section className="space-y-4">
        <div className="flex items-center gap-2 text-emerald-700">
          <ShieldCheck className="h-5 w-5" />
          <h2 className="font-display text-xl font-bold text-slate-900">
            Correctness &amp; Engineering Guarantees
          </h2>
        </div>
        <div className="grid gap-4 text-sm text-slate-700 sm:grid-cols-2">
          <GlassCard className="p-4">
            <strong className="text-slate-900">Zero Hardcoded Sequences:</strong> Every safe
            sequence, shortage explanation, and 3D node state is computed directly by the pure
            TypeScript algorithm module.
          </GlassCard>
          <GlassCard className="p-4">
            <strong className="text-slate-900">Immutable Simulation:</strong> All safety checks and
            tentative resource requests operate on deep copies so rejected requests never corrupt
            system state.
          </GlassCard>
          <GlassCard className="p-4">
            <strong className="text-slate-900">Any Valid Sequence Accepted:</strong> Practice
            challenges verify user-built sequences through step-by-step replay rather than demanding
            one hardcoded tie-break order.
          </GlassCard>
          <GlassCard className="p-4">
            <strong className="text-slate-900">Beginner &amp; Advanced Modes:</strong> Switch at any
            time in the top bar between plain-language bank explanations and formal vector notation.
          </GlassCard>
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => navigate('simulator')}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-800"
        >
          <Layers className="h-4 w-4" />
          <span>Open Simulator</span>
        </button>
      </div>
    </div>
  )
}
