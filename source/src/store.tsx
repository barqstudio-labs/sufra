import { createContext, useContext } from 'react'
import type { AppState } from './types.ts'
import { useLocalStorage } from './hooks/useLocalStorage.ts'
import { DEFAULT_STATE } from './defaults.ts'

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
  const state: AppState = { ...DEFAULT_STATE, ...raw }

  const patch = (partial: Partial<AppState>) => setState(prev => ({ ...prev, ...partial }))
  const reset = () => setState(DEFAULT_STATE)
  const replace = (next: AppState) => setState({ ...DEFAULT_STATE, ...next })

  return <Ctx.Provider value={{ state, patch, reset, replace }}>{children}</Ctx.Provider>
}

export function useStore() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}
