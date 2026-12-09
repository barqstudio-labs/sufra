export type Category =
  | 'خضار وفاكهة'
  | 'لحوم وأسماك'
  | 'ألبان وبيض'
  | 'بقالة'
  | 'توابل وأعشاب'
  | 'مخبوزات'

export const CATEGORIES: Category[] = [
  'خضار وفاكهة',
  'لحوم وأسماك',
  'ألبان وبيض',
  'بقالة',
  'توابل وأعشاب',
  'مخبوزات',
]

export interface Ingredient {
  name: string
  qty: number
  unit: string
  cat: Category
}

export interface Dish {
  id: string
  name: string
  servings: number
  ingredients: Ingredient[]
  custom?: boolean
}

export type MealKey = 'فطار' | 'غدا' | 'عشا'
export const MEALS: MealKey[] = ['فطار', 'غدا', 'عشا']
export const DAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة']

export interface PlanEntry {
  dishId: string
  portions: number
}

/** day -> meal -> entry. Missing means empty slot. */
export type Plan = Record<string, Partial<Record<MealKey, PlanEntry>>>

export interface ExtraItem {
  id: string
  name: string
  qty: number
  unit: string
  cat: Category
}

export interface AppState {
  tab: 'plan' | 'shopping' | 'dishes'
  weekTitle: string
  plan: Plan
  customDishes: Dish[]
  extraItems: ExtraItem[]
  checked: Record<string, boolean>
  /** keys the user deleted from the shopping list on purpose */
  removed: string[]
  /** fingerprint of the plan that `removed` belongs to; any plan change clears removed */
  removedFor?: string
}

export interface ShoppingLine {
  key: string
  name: string
  unit: string
  qty: number
  cat: Category
  dishes: string[]
}
