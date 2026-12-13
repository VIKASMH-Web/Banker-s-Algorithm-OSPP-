import React from 'react'
import { HelpCircle } from 'lucide-react'
import { RESOURCE_COLORS } from '../../data/theme'

export function GlassCard({
  children,
  className = '',
  hover = false,
}: {
  children: React.ReactNode
  className?: string
  hover?: boolean
}) {
  return (
    <div
      className={`glass-panel rounded-2xl ${hover ? 'glass-panel-hover' : ''} ${className}`}
    >
      {children}
    </div>
  )
}

export function StatusBadge({
  tone,
  children,
}: {
  tone: 'safe' | 'warning' | 'unsafe' | 'info' | 'neutral'
  children: React.ReactNode
}) {
  const styles: Record<typeof tone, string> = {
    safe: 'bg-emerald-50 text-emerald-800 border-emerald-300',
    warning: 'bg-amber-50 text-amber-800 border-amber-300',
    unsafe: 'bg-rose-50 text-rose-800 border-rose-300',
    info: 'bg-sky-50 text-sky-800 border-sky-300',
    neutral: 'bg-slate-100 text-slate-700 border-slate-300',
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-wide ${styles[tone]}`}
    >
      {children}
    </span>
  )
}

export function VectorChips({
  values,
  resourceNames,
  highlightDiffFrom,
}: {
  values: readonly number[]
  resourceNames: readonly string[]
  highlightDiffFrom?: readonly number[]
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {values.map((val, j) => {
        const theme = RESOURCE_COLORS[j % RESOURCE_COLORS.length]
        const prev = highlightDiffFrom?.[j]
        const delta = prev !== undefined ? val - prev : 0
        return (
          <span
            key={j}
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 font-mono text-xs font-medium tabular-nums ${theme.bg} ${theme.border} ${theme.text}`}
          >
            <span className="opacity-80">{resourceNames[j] ?? `R${j}`}:</span>
            <span className="font-bold">{val}</span>
            {delta !== 0 && (
              <span className={delta > 0 ? 'text-emerald-700 font-bold' : 'text-amber-700 font-bold'}>
                ({delta > 0 ? `+${delta}` : delta})
              </span>
            )}
          </span>
        )
      })}
    </div>
  )
}

export function InfoHint({ text }: { text: string }) {
  return (
    <span className="group relative inline-flex items-center">
      <HelpCircle className="h-3.5 w-3.5 cursor-help text-slate-500 transition-colors group-hover:text-sky-700" />
      <span className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 w-60 -translate-x-1/2 rounded-xl border border-slate-200 bg-white p-2.5 text-left text-xs font-normal leading-relaxed text-slate-700 opacity-0 shadow-xl transition-opacity group-hover:opacity-100">
        {text}
      </span>
    </span>
  )
}
