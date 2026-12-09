import type { AppState } from './types.ts'

export const DEFAULT_STATE: AppState = {
  tab: 'plan',
  weekTitle: '',
  plan: {},
  customDishes: [],
  extraItems: [],
  checked: {},
  removed: [],
  removedFor: '',
}
