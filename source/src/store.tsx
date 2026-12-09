import { createContext, useContext } from 'react'
import type { AppState } from './types.ts'
import { useLocalStorage } from './hooks/useLocalStorage.ts'
import { DEFAULT_STATE } from './defaults.ts'
import { planFingerprint } from './utils.ts'

/**
 * The deleted-keys list belongs to one version of the plan.
 * As soon as the plan changes (dish swapped, portions changed, week cleared)
 * the list is dropped, so a deleted ingredient comes back the moment it is needed again.
 */
function normalize(next: AppState): AppState {
  const fp = planFingerprint(next.plan)
  if (next.removedFor === fp) return next
  return { ...next, removed: [], removedFor: fp }
}

export { DEFAULT_STATE }

interface Store {
  state: AppState
  patch: (partial: Partial<AppState>) => void
  reset: () => void
  replace: (next: AppState) => void
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [raw, setState] = useLocalStorage<AppState>('sufra-state-v1', DEFAULT_STATE)
  const state: AppState = normalize({ ...DEFAULT_STATE, ...raw })

  const patch = (partial: Partial<AppState>) => setState(prev => normalize({ ...prev, ...partial }))
  const reset = () => setState(normalize(DEFAULT_STATE))
  const replace = (next: AppState) => setState(normalize({ ...DEFAULT_STATE, ...next }))

  return <Ctx.Provider value={{ state, patch, reset, replace }}>{children}</Ctx.Provider>
}

export function useStore() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}
