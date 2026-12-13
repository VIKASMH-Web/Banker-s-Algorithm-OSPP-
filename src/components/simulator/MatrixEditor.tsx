import { useState } from 'react'
import {
  AlertTriangle,
  BookmarkPlus,
  Dices,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import { useSimulation } from '../../hooks/useSimulation'
import { GlassCard, InfoHint, StatusBadge, VectorChips } from '../common/UI'
import { RESOURCE_COLORS } from '../../data/theme'

export function MatrixEditor({ onChecked }: { onChecked?: () => void }) {
  const {
    input,
    validation,
    appMode,
    activePresetId,
    allPresets,
    updateCell,
    updateVectorCell,
    setSupplyMode,
    addProcess,
    removeProcess,
    addResource,
    removeResource,
    loadPreset,
    loadRandomScenario,
    resetToClassic,
    saveCustomPreset,
    deleteCustomPreset,
    checkSafeState,
  } = useSimulation()

  const [saveTitle, setSaveTitle] = useState('')
  const [showSaveBox, setShowSaveBox] = useState(false)

  const supplyMode = input.supplyMode ?? 'available'
  const n = input.processNames.length
  const m = input.resourceNames.length

  const cellHasIssue = (field: 'allocation' | 'max', row: number, col: number) =>
    validation.issues.some((iss) => iss.field === field && iss.row === row && iss.col === col)

  const vectorHasIssue = (field: 'available' | 'total', col: number) =>
    validation.issues.some((iss) => iss.field === field && iss.col === col)

  const handleCheck = () => {
    checkSafeState()
    onChecked?.()
  }

  const handleSavePreset = () => {
    if (!saveTitle.trim()) return
    saveCustomPreset(saveTitle, `Custom ${n}x${m} scenario`)
    setSaveTitle('')
    setShowSaveBox(false)
  }

  return (
    <GlassCard className="p-5 sm:p-6">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            System Resource Matrices
          </h2>
          <p className="text-xs text-slate-600">
            {appMode === 'beginner'
              ? 'Edit what each program holds (Allocation) and its maximum limit (Max). Remaining Need updates automatically.'
              : 'Configure Allocation[n×m], Max[n×m], and Available[m] (or Total[m]). Need[i][j] = Max[i][j] - Allocation[i][j].'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Load preset example"
            value={activePresetId}
            onChange={(e) => {
              if (e.target.value !== 'custom' && e.target.value !== 'random') {
                loadPreset(e.target.value)
              }
            }}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-sky-600 focus:outline-none"
          >
            {allPresets.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
            <option value="custom" disabled>
              Custom Edited State
            </option>
            <option value="random" disabled>
              Random Generated State
            </option>
          </select>

          <button
            type="button"
            onClick={() => loadRandomScenario()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sky-300 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-900 transition hover:bg-sky-100"
          >
            <Dices className="h-3.5 w-3.5" />
            <span>Random Valid</span>
          </button>

          <button
            type="button"
            onClick={() => setShowSaveBox((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-sky-400"
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
            <span>Save</span>
          </button>

          <button
            type="button"
            onClick={resetToClassic}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-400"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Optional Save Custom Preset Bar */}
      {showSaveBox && (
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-slate-100 p-3">
          <input
            type="text"
            value={saveTitle}
            onChange={(e) => setSaveTitle(e.target.value)}
            placeholder="Preset name (e.g., Lab Exercise 3)"
            className="min-w-[200px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleSavePreset}
            className="rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-800"
          >
            Save to Browser
          </button>
          {allPresets.some((p) => p.category === 'custom' || p.id.startsWith('custom-')) && (
            <div className="flex w-full flex-wrap gap-1.5 pt-1">
              {allPresets
                .filter((p) => p.id.startsWith('custom-'))
                .map((p) => (
                  <span
                    key={p.id}
                    className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs text-slate-700"
                  >
                    {p.name}
                    <button
                      type="button"
                      onClick={() => deleteCustomPreset(p.id)}
                      aria-label={`Delete preset ${p.name}`}
                      className="text-rose-600 hover:text-rose-700"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </span>
                ))}
            </div>
          )}
        </div>
      )}

      {/* Dimension & Supply Mode Controls */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-700">Processes ({n}):</span>
            <button
              type="button"
              onClick={() => removeProcess()}
              disabled={n <= 0}
              aria-label="Remove process"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:border-sky-500 disabled:opacity-40"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={addProcess}
              disabled={n >= 10}
              aria-label="Add process"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:border-sky-500 disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-700">Resources ({m}):</span>
            <button
              type="button"
              onClick={() => removeResource()}
              disabled={m <= 1}
              aria-label="Remove resource type"
              title={m <= 1 ? 'At least 1 resource type is required' : 'Remove last resource type'}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:border-sky-500 disabled:opacity-40"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={addResource}
              disabled={m >= 8}
              aria-label="Add resource type"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:border-sky-500 disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-600">Input mode:</span>
          <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setSupplyMode('available')}
              className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                supplyMode === 'available'
                  ? 'bg-white text-sky-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Available Vector
            </button>
            <button
              type="button"
              onClick={() => setSupplyMode('total')}
              className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                supplyMode === 'total'
                  ? 'bg-white text-blue-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Total Resources
            </button>
          </div>
        </div>
      </div>

      {/* Available / Total Input Strip */}
      <div className="mt-4 grid gap-6 border-b border-slate-200 pb-5 md:grid-cols-2">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wider text-sky-800 uppercase">
            <span>
              {supplyMode === 'available'
                ? 'Editable Available Vector'
                : 'Editable Total System Resources'}
            </span>
            <InfoHint
              text={
                supplyMode === 'available'
                  ? 'Resources currently free in the pool right now.'
                  : 'Total units owned by the OS. Available = Total - Sum(Allocation).'
              }
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {input.resourceNames.map((rName, j) => {
              const theme = RESOURCE_COLORS[j % RESOURCE_COLORS.length]
              const val =
                supplyMode === 'available'
                  ? (input.available[j] ?? 0)
                  : (input.total?.[j] ?? 0)
              const hasErr = vectorHasIssue(supplyMode, j)
              return (
                <label
                  key={rName}
                  className={`flex flex-col items-center rounded-lg px-2.5 py-2 ${
                    hasErr ? 'bg-rose-50 ring-1 ring-rose-500' : 'bg-slate-100'
                  }`}
                >
                  <span className={`text-xs font-bold ${theme.text}`}>{rName}</span>
                  <input
                    type="number"
                    aria-label={`${supplyMode} ${rName}`}
                    value={val}
                    onChange={(e) =>
                      updateVectorCell(supplyMode, j, Number(e.target.value))
                    }
                    className="mt-1 w-14 rounded-lg border border-slate-300 bg-white px-1.5 py-1 text-center font-mono text-sm font-bold tabular-nums text-slate-900 focus:border-sky-600 focus:outline-none"
                  />
                </label>
              )
            })}
          </div>
        </div>

        <div className="flex flex-col justify-center space-y-2">
          <div className="text-xs font-bold tracking-wider text-slate-600 uppercase">
            {supplyMode === 'available'
              ? 'Derived Total System Supply'
              : 'Derived Available Vector (Pool)'}
          </div>
          {validation.normalizedAvailable.length === m ? (
            <VectorChips
              values={
                supplyMode === 'available'
                  ? validation.normalizedTotal
                  : validation.normalizedAvailable
              }
              resourceNames={input.resourceNames}
            />
          ) : (
            <span className="text-xs font-medium text-rose-700">
              Fix validation issues to compute derived vector.
            </span>
          )}
        </div>
      </div>

      {/* Validation Error Banner */}
      {!validation.valid && (
        <div
          role="alert"
          className="mt-4 rounded-lg bg-rose-50 p-4 text-sm text-rose-900 ring-1 ring-rose-300"
        >
          <div className="mb-1.5 flex items-center gap-2 font-bold text-rose-800">
            <AlertTriangle className="h-4 w-4" />
            <span>Validation Issues ({validation.issues.length})</span>
          </div>
          <ul className="list-disc space-y-1 pl-5 text-xs">
            {validation.issues.map((iss, idx) => (
              <li key={idx}>{iss.message}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Matrices Table */}
      <div className="mt-5 overflow-x-auto">
        {n === 0 ? (
          <div className="rounded-xl bg-slate-100 p-6 text-center text-sm text-slate-700">
            No processes in the system (0 rows). Click <strong>+</strong> next to Processes to add
            one, or run Check Safe State to verify the vacuous safe case.
          </div>
        ) : (
          <table className="w-full min-w-[640px] border-separate border-spacing-y-1.5 text-left text-xs">
            <thead>
              <tr className="text-slate-600">
                <th className="px-3 py-2 font-semibold">Process</th>
                <th className="px-3 py-2 text-center font-semibold">
                  <span className="inline-flex items-center gap-1 text-sky-800">
                    Allocation
                    <InfoHint text="Resources currently held by each process." />
                  </span>
                </th>
                <th className="px-3 py-2 text-center font-semibold">
                  <span className="inline-flex items-center gap-1 text-blue-800">
                    Maximum
                    <InfoHint text="Peak resources each process may require at once." />
                  </span>
                </th>
                <th className="px-3 py-2 text-center font-semibold">
                  <span className="inline-flex items-center gap-1 text-emerald-800">
                    Need (Max - Alloc)
                    <InfoHint text="Automatically computed remaining resources required to finish." />
                  </span>
                </th>
                <th className="px-2 py-2 text-right font-semibold">Row</th>
              </tr>
              <tr className="text-xs text-slate-500">
                <th />
                <th className="px-3 pb-1 text-center font-mono">
                  <div className="flex justify-center gap-2">
                    {input.resourceNames.map((r, j) => (
                      <span key={r} className={`w-12 text-center font-bold ${RESOURCE_COLORS[j % RESOURCE_COLORS.length].text}`}>
                        {r}
                      </span>
                    ))}
                  </div>
                </th>
                <th className="px-3 pb-1 text-center font-mono">
                  <div className="flex justify-center gap-2">
                    {input.resourceNames.map((r, j) => (
                      <span key={r} className={`w-12 text-center font-bold ${RESOURCE_COLORS[j % RESOURCE_COLORS.length].text}`}>
                        {r}
                      </span>
                    ))}
                  </div>
                </th>
                <th className="px-3 pb-1 text-center font-mono">
                  <div className="flex justify-center gap-2">
                    {input.resourceNames.map((r) => (
                      <span key={r} className="w-10 text-center font-semibold text-slate-600">
                        {r}
                      </span>
                    ))}
                  </div>
                </th>
                <th />
              </tr>
            </thead>
            <tbody>
              {input.processNames.map((pName, i) => (
                <tr key={pName} className="rounded-xl bg-slate-50">
                  <td className="rounded-l-xl border-y border-l border-slate-200 px-3 py-2 font-mono text-sm font-bold text-slate-900">
                    {pName}
                  </td>

                  {/* Allocation Row */}
                  <td className="border-y border-slate-200 px-3 py-2">
                    <div className="flex justify-center gap-2">
                      {input.resourceNames.map((rName, j) => {
                        const err = cellHasIssue('allocation', i, j)
                        return (
                          <input
                            key={rName}
                            type="number"
                            aria-label={`Allocation ${pName} ${rName}`}
                            value={input.allocation[i]?.[j] ?? 0}
                            onChange={(e) => updateCell('allocation', i, j, Number(e.target.value))}
                            className={`w-12 rounded-lg border px-1.5 py-1.5 text-center font-mono text-xs font-semibold tabular-nums focus:outline-none ${
                              err
                                ? 'border-rose-500 bg-rose-50 text-rose-900'
                                : 'border-slate-300 bg-white text-slate-900 focus:border-sky-600'
                            }`}
                          />
                        )
                      })}
                    </div>
                  </td>

                  {/* Maximum Row */}
                  <td className="border-y border-slate-200 px-3 py-2">
                    <div className="flex justify-center gap-2">
                      {input.resourceNames.map((rName, j) => {
                        const err = cellHasIssue('max', i, j)
                        return (
                          <input
                            key={rName}
                            type="number"
                            aria-label={`Maximum ${pName} ${rName}`}
                            value={input.max[i]?.[j] ?? 0}
                            onChange={(e) => updateCell('max', i, j, Number(e.target.value))}
                            className={`w-12 rounded-lg border px-1.5 py-1.5 text-center font-mono text-xs font-semibold tabular-nums focus:outline-none ${
                              err
                                ? 'border-rose-500 bg-rose-50 text-rose-900'
                                : 'border-slate-300 bg-white text-slate-900 focus:border-blue-600'
                            }`}
                          />
                        )
                      })}
                    </div>
                  </td>

                  {/* Auto Need Row */}
                  <td className="border-y border-slate-200 px-3 py-2">
                    <div className="flex justify-center gap-2">
                      {input.resourceNames.map((rName, j) => {
                        const val =
                          (input.max[i]?.[j] ?? 0) - (input.allocation[i]?.[j] ?? 0)
                        return (
                          <span
                            key={rName}
                            className={`flex h-8 w-10 items-center justify-center rounded-lg border font-mono text-xs font-bold tabular-nums ${
                              val < 0
                                ? 'border-rose-300 bg-rose-50 text-rose-800'
                                : 'border-emerald-300 bg-emerald-50 text-emerald-800'
                            }`}
                          >
                            {val}
                          </span>
                        )
                      })}
                    </div>
                  </td>

                  <td className="rounded-r-xl border-y border-r border-slate-200 px-2 py-2 text-right">
                    <button
                      type="button"
                      onClick={() => removeProcess(i)}
                      aria-label={`Remove ${pName}`}
                      className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Prominent CHECK SAFE STATE CTA */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
        <div className="flex items-center gap-2">
          <StatusBadge tone={validation.valid ? 'info' : 'unsafe'}>
            {validation.valid ? 'Matrix Valid' : 'Fix Errors to Check'}
          </StatusBadge>
        </div>

        <button
          type="button"
          onClick={handleCheck}
          disabled={!validation.valid}
          className="inline-flex items-center gap-2.5 rounded-2xl bg-emerald-700 px-7 py-3.5 font-display text-sm font-bold tracking-wide text-white shadow-md shadow-slate-900/15 transition-colors hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ShieldCheck className="h-5 w-5" />
          <span>CHECK SAFE STATE</span>
        </button>
      </div>
    </GlassCard>
  )
}
