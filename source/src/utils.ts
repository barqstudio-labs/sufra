import type { AppState, Dish, ShoppingLine, Category, PlanEntry, MealKey, Plan } from './types.ts'
import { CATEGORIES, DAYS, MEALS } from './types.ts'

export function buildShoppingList(dishes: Dish[], state: AppState): ShoppingLine[] {
  const byId = new Map(dishes.map(d => [d.id, d]))
  const lines = new Map<string, ShoppingLine>()

  for (const day of DAYS) {
    const dayPlan = state.plan[day]
    if (!dayPlan) continue
    for (const meal of MEALS) {
      const entry: PlanEntry | undefined = dayPlan[meal]
      if (!entry) continue
      const dish = byId.get(entry.dishId)
      if (!dish) continue
      const portions = entry.portions || 1
      for (const ing of dish.ingredients) {
        const key = `${ing.name}|${ing.unit}`
        if (state.removed?.includes(key)) continue
        const found = lines.get(key)
        if (found) {
          found.qty += ing.qty * portions
          if (!found.dishes.includes(dish.name)) found.dishes.push(dish.name)
        } else {
          lines.set(key, {
            key,
            name: ing.name,
            unit: ing.unit,
            qty: Math.round(ing.qty * portions * 100) / 100,
            cat: ing.cat,
            dishes: [dish.name],
          })
        }
      }
    }
  }

  for (const extra of state.extraItems) {
    const key = `extra:${extra.id}`
    if (state.removed?.includes(key)) continue
    lines.set(key, {
      key,
      name: extra.name,
      unit: extra.unit,
      qty: extra.qty,
      cat: extra.cat,
      dishes: ['إضافة يدوية'],
    })
  }

  const order = (c: Category) => CATEGORIES.indexOf(c)
  return [...lines.values()].sort((a, b) => order(a.cat) - order(b.cat) || a.name.localeCompare(b.name, 'ar'))
}

export function plannedMeals(state: AppState): number {
  let count = 0
  for (const day of DAYS) {
    const dayPlan = state.plan[day]
    if (!dayPlan) continue
    for (const meal of MEALS) if (dayPlan[meal]) count++
  }
  return count
}

export function buildShareText(state: AppState, lines: ShoppingLine[]): string {
  const out: string[] = []
  out.push(`*قائمة مشتريات ${state.weekTitle || 'الأسبوع'}*`)
  if (lines.length === 0) {
    out.push('لسه مفيش حاجة في القائمة.')
    return out.join('\n')
  }
  for (const cat of CATEGORIES) {
    const group = lines.filter(l => l.cat === cat)
    if (group.length === 0) continue
    out.push('')
    out.push(`*${cat}*`)
    for (const l of group) {
      out.push(`• ${l.name}: ${formatQty(l.qty)} ${l.unit}`)
    }
  }
  out.push('')
  out.push('— من تطبيق سفرة')
  return out.join('\n')
}

export function buildPlanText(state: AppState, dishes: Dish[]): string {
  const byId = new Map(dishes.map(d => [d.id, d]))
  const out: string[] = [`*خطة ${state.weekTitle || 'الأسبوع'}*`]
  for (const day of DAYS) {
    const dayPlan = state.plan[day] ?? {}
    const meals = MEALS
      .map(m => {
        const e = dayPlan[m]
        if (!e) return null
        const dish = byId.get(e.dishId)
        if (!dish) return null
        return `${m}: ${dish.name}${e.portions !== 1 ? ` (×${formatQty(e.portions)})` : ''}`
      })
      .filter(Boolean)
    out.push(`${day}: ${meals.length ? meals.join(' — ') : '—'}`)
  }
  out.push('')
  out.push('— من تطبيق سفرة')
  return out.join('\n')
}

export function formatQty(qty: number): string {
  if (Number.isInteger(qty)) return arNum(qty)
  const rounded = Math.round(qty * 100) / 100
  return arNum(rounded.toLocaleString('en-US', { maximumFractionDigits: 2 })).replace('.', '٫')
}

/** Signature of the plan (dish + portions per slot). Any change means "removed" no longer applies. */
export function planFingerprint(plan: Plan | undefined): string {
  if (!plan) return ''
  const parts: string[] = []
  for (const day of DAYS) {
    const dayPlan = plan[day]
    if (!dayPlan) continue
    for (const meal of MEALS) {
      const e = dayPlan[meal]
      if (!e) continue
      parts.push(`${day}/${meal}/${e.dishId}/${e.portions || 1}`)
    }
  }
  return parts.join('|')
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 9)
}

export const MEAL_ORDER = MEALS
export type { MealKey }

export function arNum(v: number | string): string {
  return String(v).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[+d])
}

export function latinNum(v: string): string {
  return v.replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
}
