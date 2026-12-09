import { useMemo, useState } from 'react'
import { useStore } from '../store.tsx'
import { allDishes } from '../data/dishes.ts'
import { CATEGORIES } from '../types.ts'
import type { Category, Dish, Ingredient } from '../types.ts'
import { formatQty, uid, arNum, latinNum } from '../utils.ts'
import { IconPlus, IconTrash, IconSearch } from './Icons.tsx'
import { ConfirmDialog } from './ConfirmDialog.tsx'

interface Row {
  name: string
  qty: string
  unit: string
  cat: Category
}

const emptyRow = (): Row => ({ name: '', qty: '1', unit: 'عدد', cat: 'بقالة' })

export default function Dishes() {
  const { state, patch } = useStore()
  const dishes = useMemo(() => allDishes(state.customDishes), [state.customDishes])
  const [query, setQuery] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  const [askDel, setAskDel] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [servings, setServings] = useState('4')
  const [rows, setRows] = useState<Row[]>([emptyRow(), emptyRow(), emptyRow()])
  const [error, setError] = useState('')

  const filtered = dishes.filter(d => d.name.includes(query.trim()))

  function updateRow(idx: number, patchRow: Partial<Row>) {
    setRows(prev => prev.map((r, i) => (i === idx ? { ...r, ...patchRow } : r)))
  }

  function saveDish() {
    const trimmed = name.trim()
    const ingredients: Ingredient[] = rows
      .filter(r => r.name.trim() && parseFloat(r.qty) > 0)
      .map(r => ({
        name: r.name.trim(),
        qty: Math.round(parseFloat(r.qty) * 100) / 100,
        unit: r.unit.trim() || 'عدد',
        cat: r.cat,
      }))
    if (!trimmed) return setError('اكتب اسم الطبق')
    if (ingredients.length === 0) return setError('ضيف مكوّن واحد على الأقل بكمية صحيحة')
    if (state.customDishes.some(d => d.name === trimmed)) return setError('عندك طبق بنفس الاسم')

    const dish: Dish = {
      id: `custom-${uid()}`,
      name: trimmed,
      servings: Math.max(1, parseInt(servings) || 4),
      ingredients,
      custom: true,
    }
    patch({ customDishes: [...state.customDishes, dish] })
    setName('')
    setServings('4')
    setRows([emptyRow(), emptyRow(), emptyRow()])
    setError('')
    setAdding(false)
    setOpenId(dish.id)
  }

  function removeDish(id: string) {
    setAskDel(id)
  }

  function confirmRemove() {
    if (!askDel) return
    patch({ customDishes: state.customDishes.filter(d => d.id !== askDel) })
    if (openId === askDel) setOpenId(null)
    setAskDel(null)
  }

  return (
    <section className="card">
      <div className="card-head">
        <div>
          <h2>الأطباق</h2>
          <p className="sub">{arNum(dishes.length)} طبق في المكتبة · {arNum(state.customDishes.length)} من عندك</p>
        </div>
        <button className="btn-primary small" onClick={() => setAdding(a => !a)}>
          <IconPlus /> طبق جديد
        </button>
      </div>

      {adding && (
        <div className="dish-form">
          <div className="dish-form-top">
            <div className="field">
              <label>اسم الطبق</label>
              <input value={name} onChange={e => setName(e.target.value)} placeholder="مثال: صينية بطاطس باللحمة" maxLength={40} />
            </div>
            <div className="field small-field">
              <label>يكفي كام؟</label>
              <input type="text" inputMode="numeric" dir="ltr" value={arNum(servings)} onChange={e => setServings(latinNum(e.target.value).replace(/[^0-9]/g, ""))} />
            </div>
          </div>

          <div className="ing-head">
            <span>المكوّن</span><span>الكمية</span><span>الوحدة</span><span>القسم</span><span />
          </div>
          {rows.map((r, idx) => (
            <div className="ing-row" key={idx}>
              <input value={r.name} onChange={e => updateRow(idx, { name: e.target.value })} placeholder="اسم المكوّن" maxLength={30} />
              <input type="number" min="0.25" step="0.25" value={r.qty} onChange={e => updateRow(idx, { qty: e.target.value })} />
              <input value={r.unit} onChange={e => updateRow(idx, { unit: e.target.value })} maxLength={10} />
              <select value={r.cat} onChange={e => updateRow(idx, { cat: e.target.value as Category })}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <button className="icon-btn" onClick={() => setRows(prev => prev.filter((_, i) => i !== idx))} aria-label="حذف المكوّن">
                <IconTrash size={12} />
              </button>
            </div>
          ))}
          <div className="dish-form-actions">
            <button className="btn-secondary small" onClick={() => setRows(prev => [...prev, emptyRow()])}>+ مكوّن</button>
            <button className="btn-primary small" onClick={saveDish}>حفظ الطبق</button>
            <button className="btn-ghost small" onClick={() => { setAdding(false); setError('') }}>إلغاء</button>
          </div>
          {error && <p className="form-error">{error}</p>}
        </div>
      )}

      <div className="search-box">
        <IconSearch />
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="دوّر على طبق…" aria-label="بحث في الأطباق" />
      </div>

      <ul className="dish-list">
        {filtered.map(d => (
          <li key={d.id} className={`dish-item${openId === d.id ? ' open' : ''}`}>
            <button className="dish-head" onClick={() => setOpenId(openId === d.id ? null : d.id)}>
              <span className="dish-name">{d.name}</span>
              <span className="dish-meta">
                {arNum(d.ingredients.length)} مكوّن · تكفي {arNum(d.servings)}
                {d.custom && <span className="tag">طبقك</span>}
              </span>
            </button>
            {openId === d.id && (
              <div className="dish-body">
                <ul className="ing-list">
                  {d.ingredients.map((ing, i) => (
                    <li key={i}>
                      <span>{ing.name}</span>
                      <span className="ing-qty">{formatQty(ing.qty)} {ing.unit}</span>
                    </li>
                  ))}
                </ul>
                {d.custom && (
                  <button className="btn-danger small" onClick={() => removeDish(d.id)}>
                    <IconTrash size={12} /> حذف الطبق
                  </button>
                )}
              </div>
            )}
          </li>
        ))}
        {filtered.length === 0 && <li className="pick-empty">مفيش نتائج.</li>}
      </ul>

      <ConfirmDialog
        open={askDel !== null}
        title="تحذف الطبق من مكتبتك؟"
        body="الطبق هيتشال من المكتبة، ولو كان في خطة الأسبوع هيتشال منها كمان."
        confirmLabel="احذف الطبق"
        onConfirm={confirmRemove}
        onCancel={() => setAskDel(null)}
      />
    </section>
  )
}
