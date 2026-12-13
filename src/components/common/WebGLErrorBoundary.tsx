import React from 'react'
import { Box } from 'lucide-react'

interface State {
  hasError: boolean
}

export class WebGLErrorBoundary extends React.Component<
  { children: React.ReactNode; fallbackTitle?: string },
  State
> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-slate-100 p-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-300 bg-sky-50 text-sky-700">
            <Box className="h-6 w-6" />
          </div>
          <div className="font-display text-base font-bold text-slate-900">
            {this.props.fallbackTitle ?? '3D WebGL View Unavailable'}
          </div>
          <p className="max-w-sm text-xs leading-relaxed text-slate-600">
            WebGL rendering could not be initialized in this browser context. All matrix,
            step-by-step, sequence, and resource request simulations remain fully interactive.
          </p>
        </div>
      )
    }
    return this.props.children
  }
}
