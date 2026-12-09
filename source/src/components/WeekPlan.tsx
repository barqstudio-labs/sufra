import { useMemo, useState } from 'react'
import { useStore } from '../store.tsx'
import { allDishes } from '../data/dishes.ts'
import { DAYS, MEALS } from '../types.ts'
import type { Dish, MealKey, PlanEntry } from '../types.ts'
import {buildPlanText, plannedMeals, arNum} from '../utils.ts'
import { ConfirmDialog } from './ConfirmDialog.tsx'
import { IconWhatsApp, IconPrint, IconTrash, IconSearch } from './Icons.tsx'

interface PickerTarget {
  day: string
  meal: MealKey
}

export default function WeekPlan() {
  const { state, patch, reset } = useStore()
  const dishes = useMemo(() => allDishes(state.customDishes), [state.customDishes])
  const byId = useMemo(() => new Map(dishes.map(d => [d.id, d])), [dishes])
  const [target, setTarget] = useState<PickerTarget | null>(null)
  const [query, setQuery] = useState('')
  const [ask, setAsk] = useState<'clear' | 'reset' | null>(null)

  const filled = plannedMeals(state)

  function setEntry(day: string, meal: MealKey, entry: PlanEntry | null) {
    const dayPlan = { ...(state.plan[day] ?? {}) }
    if (entry) dayPlan[meal] = entry
    else delete dayPlan[meal]
    patch({ plan: { ...state.plan, [day]: dayPlan } })
  }

  function pick(dish: Dish) {
    if (!target) return
    setEntry(target.day, target.meal, { dishId: dish.id, portions: 1 })
    setTarget(null)
    setQuery('')
  }

  function setPortions(day: string, meal: MealKey, portions: number) {
    const entry = state.plan[day]?.[meal]
    if (!entry) return
    setEntry(day, meal, { ...entry, portions })
  }

  function clearWeek() {
    patch({ plan: {} })
  }

  const planText = buildPlanText(state, dishes)
  const filtered = dishes.filter(d => d.name.includes(query.trim()))

  return (
    <section className="card">
      <div className="card-head">
        <div>
          <h2>خطة الأسبوع</h2>
          <p className="sub">{arNum(filled)} وجبة مخططة من ٢١ · دوس على أي خانة تختار الطبق</p>
        </div>
        <div className="head-actions">
          <a
            className="btn-whatsapp small"
            href={`https://wa.me/?text=${encodeURIComponent(planText)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <IconWhatsApp size={14} /> شارك
          </a>
          <button className="btn-secondary small" onClick={() => window.print()}>
            <IconPrint size={14} /> طباعة
          </button>
        </div>
      </div>

      <div className="week-grid">
        {DAYS.map(day => (
          <div className="day-row" key={day}>
            <span className="day-name">{day}</span>
            <div className="day-meals">
              {MEALS.map(meal => {
                const entry = state.plan[day]?.[meal]
                const dish = entry ? byId.get(entry.dishId) : undefined
                return (
                  <div className={`meal-cell${dish ? ' filled' : ''}`} key={meal}>
                    <span className="meal-label">{meal}</span>
                    {dish ? (
                      <div className="meal-body">
                        <button className="meal-dish" onClick={() => setTarget({ day, meal })}>
                          {dish.name}
                        </button>
                        <div className="meal-tools">
                          <select
                            className="portions"
                            value={entry!.portions}
                            onChange={e => setPortions(day, meal, Number(e.target.value))}
                            aria-label={`مقدار ${dish.name}`}
                          >
                            <option value={0.5}>نصف</option>
                            <option value={1}>١×</option>
                            <option value={2}>٢×</option>
                            <option value={3}>٣×</option>
                          </select>
                          <button
                            className="icon-btn"
                            onClick={() => setEntry(day, meal, null)}
                            aria-label={`مسح ${meal} ${day}`}
                          >
                            <IconTrash size={13} />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button className="meal-empty" onClick={() => setTarget({ day, meal })}>
                        + اختار طبق
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="row-actions">
        <button className="btn-ghost small" onClick={() => setAsk('clear')}>امسح خطة الأسبوع</button>
        <button className="btn-ghost small" onClick={() => setAsk('reset')}>
          ابدأ من جديد
        </button>
      </div>

      {target && (
        <div className="modal-overlay" onMouseDown={e => { if (e.target === e.currentTarget) setTarget(null) }}>
          <div className="modal-card">
            <div className="modal-head">
              <h3>{target.meal} {target.day}</h3>
              <button className="btn-ghost small" onClick={() => setTarget(null)}>إلغاء</button>
            </div>
            <div className="search-box">
              <IconSearch />
              <input
                autoFocus
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="دوّر على طبق…"
                aria-label="بحث في الأطباق"
              />
            </div>
            <ul className="pick-list">
              {filtered.map(d => (
                <li key={d.id}>
                  <button className="pick-item" onClick={() => pick(d)}>
                    <span className="pick-name">{d.name}</span>
                    <span className="pick-meta">{arNum(d.ingredients.length)} مكوّن · تكفي {arNum(d.servings)}</span>
                  </button>
                </li>
              ))}
              {filtered.length === 0 && (
                <li className="pick-empty">مفيش طبق بالاسم ده. تقدر تضيف طبق جديد من تبويب «الأطباق».</li>
              )}
            </ul>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={ask === 'clear'}
        title="تمسح خطة الأسبوع؟"
        body="هتتشال كل الوجبات المخططة من الأسبوع."
        confirmLabel="امسح الخطة"
        onConfirm={() => { setAsk(null); clearWeek() }}
        onCancel={() => setAsk(null)}
      />
      <ConfirmDialog
        open={ask === 'reset'}
        title="تبدأ من جديد؟"
        body="هيتمسح كل حاجة: الخطة وقائمة المشتريات والأطباق اللي ضفتها."
        confirmLabel="ابدأ من جديد"
        onConfirm={() => { setAsk(null); reset() }}
        onCancel={() => setAsk(null)}
      />
    </section>
  )
}
