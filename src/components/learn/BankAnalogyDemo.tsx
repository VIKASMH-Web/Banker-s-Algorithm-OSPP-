import { useMemo, useState } from 'react'
import { Landmark, RotateCcw, ShieldAlert, ShieldCheck, UserCheck } from 'lucide-react'
import { runSafetyAlgorithm } from '../../algorithm'
import type { SystemInput } from '../../types/simulation'
import { StatusBadge } from '../common/UI'

interface CustomerConfig {
  id: string
  name: string
  borrowed: number
  limit: number
}

const INITIAL_TOTAL_VAULT = 10

const INITIAL_CUSTOMERS: CustomerConfig[] = [
  { id: 'c0', name: 'Alice (P0)', borrowed: 2, limit: 5 },
  { id: 'c1', name: 'Bob (P1)', borrowed: 2, limit: 4 },
  { id: 'c2', name: 'Carol (P2)', borrowed: 3, limit: 8 },
]

export function BankAnalogyDemo() {
  const [customers, setCustomers] = useState<CustomerConfig[]>(INITIAL_CUSTOMERS)

  const totalLent = useMemo(
    () => customers.reduce((sum, c) => sum + c.borrowed, 0),
    [customers]
  )
  const vaultCash = INITIAL_TOTAL_VAULT - totalLent

  const systemInput: SystemInput = useMemo(
    () => ({
      processNames: customers.map((c) => c.name),
      resourceNames: ['Gold Coins'],
      allocation: customers.map((c) => [c.borrowed]),
      max: customers.map((c) => [c.limit]),
      available: [vaultCash],
      total: [INITIAL_TOTAL_VAULT],
      supplyMode: 'total',
    }),
    [customers, vaultCash]
  )

  const safety = useMemo(() => runSafetyAlgorithm(systemInput), [systemInput])

  const lendOne = (idx: number) => {
    setCustomers((prev) =>
      prev.map((c, i) => {
        if (i !== idx) return c
        if (vaultCash <= 0 || c.borrowed >= c.limit) return c
        return { ...c, borrowed: c.borrowed + 1 }
      })
    )
  }

  const repayOne = (idx: number) => {
    setCustomers((prev) =>
      prev.map((c, i) => {
        if (i !== idx || c.borrowed <= 0) return c
        return { ...c, borrowed: c.borrowed - 1 }
      })
    )
  }

  return (
    <section className="space-y-5 border-t border-slate-200 pt-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sky-700">
            <Landmark className="h-5 w-5" />
            <h2 className="font-display text-xl font-bold text-slate-900">
              Interactive Bank Analogy Lab
            </h2>
          </div>
          <p className="max-w-[65ch] text-sm text-slate-700">
            The bank has <strong className="text-slate-900">${INITIAL_TOTAL_VAULT}k</strong> total
            capital. Try lending extra money to customers and watch the real Banker&apos;s Algorithm
            evaluate whether the bank stays SAFE or enters an UNSAFE state.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <StatusBadge tone={safety.isSafe ? 'safe' : 'unsafe'}>
            {safety.isSafe ? (
              <>
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>BANK SAFE</span>
              </>
            ) : (
              <>
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>BANK UNSAFE</span>
              </>
            )}
          </StatusBadge>
          <button
            type="button"
            onClick={() => setCustomers(INITIAL_CUSTOMERS)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-sky-400"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Bank
          </button>
        </div>
      </div>

      {/* Vault Bar */}
      <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-medium text-slate-700">
            Vault Cash Available (<code className="font-semibold text-sky-800">Available = Total - Lent</code>):
          </span>
          <span className="font-mono text-lg font-bold tabular-nums text-sky-700">
            ${vaultCash}k{' '}
            <span className="text-xs font-normal text-slate-600">/ ${INITIAL_TOTAL_VAULT}k</span>
          </span>
        </div>
        <div className="flex gap-1.5">
          {Array.from({ length: INITIAL_TOTAL_VAULT }, (_, idx) => (
            <div
              key={idx}
              className={`h-3 flex-1 rounded-sm transition-colors ${
                idx < vaultCash ? 'bg-sky-600' : 'bg-slate-200'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Customer Cards (flat top-level grid) */}
      <div className="grid gap-4 md:grid-cols-3">
        {customers.map((c, idx) => {
          const need = c.limit - c.borrowed
          const canFinishNow = need <= vaultCash
          return (
            <div
              key={c.id}
              className={`rounded-2xl border p-5 transition-colors ${
                canFinishNow
                  ? 'border-emerald-300 bg-emerald-50/70'
                  : 'border-amber-300 bg-amber-50/70'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-display text-sm font-bold text-slate-900">
                  <UserCheck className="h-4 w-4 text-sky-700" />
                  {c.name}
                </span>
                <span
                  className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                    canFinishNow
                      ? 'bg-emerald-100 text-emerald-900'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  {canFinishNow ? 'Can finish now' : `Needs $${need}k`}
                </span>
              </div>

              <div className="mt-3 space-y-1.5 text-xs text-slate-700">
                <div className="flex justify-between">
                  <span>Already Borrowed (Allocation):</span>
                  <span className="font-mono font-bold tabular-nums text-slate-900">${c.borrowed}k</span>
                </div>
                <div className="flex justify-between">
                  <span>Loan Limit (Max):</span>
                  <span className="font-mono font-bold tabular-nums text-slate-900">${c.limit}k</span>
                </div>
                <div className="flex justify-between">
                  <span>Still Needed (Need):</span>
                  <span className="font-mono font-bold tabular-nums text-sky-800">${need}k</span>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  disabled={vaultCash <= 0 || c.borrowed >= c.limit}
                  onClick={() => lendOne(idx)}
                  className="flex-1 rounded-lg bg-sky-700 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  + Lend $1k
                </button>
                <button
                  type="button"
                  disabled={c.borrowed <= 0}
                  onClick={() => repayOne(idx)}
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-slate-400 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  - Return $1k
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Live Banker Verdict */}
      <div
        className={`rounded-xl border p-4 text-sm ${
          safety.isSafe
            ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
            : 'border-rose-300 bg-rose-50 text-rose-950'
        }`}
      >
        {safety.isSafe ? (
          <p className="max-w-[58ch]">
            <strong>Safe!</strong> Even if all customers ask for their full remaining loans, the
            bank can finish them in order:{' '}
            <span className="font-mono font-bold text-emerald-800">
              {safety.safeSequenceNames.join(' → ')}
            </span>
            . Try lending $1k to Carol to see how a single extra loan can push the bank into an
            unsafe state.
          </p>
        ) : (
          <p className="max-w-[58ch]">
            <strong>Unsafe!</strong> With only <strong>${vaultCash}k</strong> left in the vault, no
            customer can reach their loan limit right now. Deadlock hasn&apos;t happened yet, but if
            everyone demands their remaining loan at once, nobody can finish.
          </p>
        )}
      </div>
    </section>
  )
}
