import { useMemo, useState } from 'react'
import { useStore } from '../store.tsx'
import { allDishes } from '../data/dishes.ts'
import { CATEGORIES } from '../types.ts'
import type { Category } from '../types.ts'
import { buildShoppingList, buildShareText, formatQty, uid, arNum, latinNum } from '../utils.ts'
import { IconWhatsApp, IconPrint, IconCopy, IconPlus, IconTrash } from './Icons.tsx'

export default function ShoppingList() {
  const { state, patch } = useStore()
  const dishes = useMemo(() => allDishes(state.customDishes), [state.customDishes])
  const lines = useMemo(() => buildShoppingList(dishes, state), [dishes, state])

  const [name, setName] = useState('')
  const [qty, setQty] = useState('1')
  const [unit, setUnit] = useState('عدد')
  const [cat, setCat] = useState<Category>('بقالة')
  const [copied, setCopied] = useState(false)

  const doneCount = lines.filter(l => state.checked[l.key]).length
  const total = lines.length
  const pct = total === 0 ? 0 : Math.round((doneCount / total) * 100)

  function toggle(key: string) {
    patch({ checked: { ...state.checked, [key]: !state.checked[key] } })
  }

  function addExtra() {
    const trimmed = name.trim()
    const parsed = parseFloat(qty)
    if (!trimmed || isNaN(parsed) || parsed <= 0) return
    patch({
      extraItems: [...state.extraItems, { id: uid(), name: trimmed, qty: parsed, unit: unit.trim() || 'عدد', cat }],
    })
    setName('')
    setQty('1')
  }

  function removeExtra(id: string) {
    patch({ extraItems: state.extraItems.filter(e => e.id !== id) })
  }

  async function copyList() {
    try {
      await navigator.clipboard.writeText(buildShareText(state, lines))
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* clipboard can be blocked; the share button still works */
    }
  }

  const shareText = buildShareText(state, lines)

  return (
    <section className="card">
      <div className="card-head">
        <div>
          <h2>قائمة المشتريات</h2>
          <p className="sub">{arNum(total)} صنف · {arNum(doneCount)} اتشطب</p>
        </div>
        <div className="head-actions">
          <a
            className={`btn-whatsapp small${total === 0 ? ' disabled' : ''}`}
            href={total === 0 ? undefined : `https://wa.me/?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={total === 0}
          >
            <IconWhatsApp size={14} /> واتساب
          </a>
          <button className="btn-secondary small" onClick={copyList} disabled={total === 0}>
            <IconCopy size={14} /> {copied ? 'اتنسخ ✓' : 'نسخ'}
          </button>
          <button className="btn-secondary small" onClick={() => window.print()} disabled={total === 0}>
            <IconPrint size={14} /> طباعة
          </button>
        </div>
      </div>

      {total > 0 && (
        <div className="progress">
          <div className="progress-bar"><span style={{ width: `${pct}%` }} /></div>
          <span className="progress-text">{arNum(pct)}%</span>
        </div>
      )}

      {total === 0 ? (
        <div className="empty">
          <p>لسه مفيش حاجة في القائمة.</p>
          <button className="btn-primary" onClick={() => patch({ tab: 'plan' })}>ابدأ من خطة الأسبوع</button>
        </div>
      ) : (
        <div className="shopping">
          {CATEGORIES.map(c => {
            const group = lines.filter(l => l.cat === c)
            if (group.length === 0) return null
            return (
              <div className="shop-group" key={c}>
                <h3>{c}</h3>
                <ul>
                  {group.map(l => (
                    <li key={l.key} className={`shop-item${state.checked[l.key] ? ' done' : ''}`}>
                      <label className="shop-check">
                        <input
                          type="checkbox"
                          checked={!!state.checked[l.key]}
                          onChange={() => toggle(l.key)}
                          aria-label={`${l.name} اتشطب`}
                        />
                        <span className="shop-name">{l.name}</span>
                      </label>
                      <span className="shop-qty">{formatQty(l.qty)} {l.unit}</span>
                      <span className="shop-src">{l.dishes.slice(0, 2).join(' · ')}</span>
                      {l.key.startsWith('extra:') && (
                        <button
                          className="icon-btn"
                          onClick={() => removeExtra(l.key.slice(6))}
                          aria-label={`حذف ${l.name}`}
                        >
                          <IconTrash size={12} />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>
      )}

      <div className="add-extra">
        <h3>ضيف صنف مش في الخطة</h3>
        <div className="extra-form">
          <input
            className="grow"
            placeholder="اسم الصنف (مثال: مناديل)"
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addExtra()}
            maxLength={40}
            aria-label="اسم الصنف"
          />
          <input
            className="tiny"
            type="text"
            inputMode="decimal"
            dir="ltr"
            value={arNum(qty)}
            onChange={e => setQty(latinNum(e.target.value).replace(/[^0-9.]/g, ''))}
            aria-label="الكمية"
          />
          <input
            className="tiny"
            value={unit}
            onChange={e => setUnit(e.target.value)}
            maxLength={10}
            aria-label="الوحدة"
          />
          <select value={cat} onChange={e => setCat(e.target.value as Category)} aria-label="القسم">
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button className="btn-primary small" onClick={addExtra} disabled={!name.trim()}>
            <IconPlus /> ضيف
          </button>
        </div>
      </div>

      {total > 0 && (
        <div className="row-actions">
          <button className="btn-ghost small" onClick={() => patch({ checked: {} })}>شيل علامة الكل</button>
          <button
            className="btn-ghost small"
            onClick={() => {
              const gone = lines.filter(l => state.checked[l.key]).map(l => l.key)
              if (gone.length === 0) return
              const extraGone = new Set(gone.filter(k => k.startsWith('extra:')).map(k => k.slice(6)))
              const cleared = { ...state.checked }
              for (const k of gone) delete cleared[k]
              patch({
                checked: cleared,
                extraItems: state.extraItems.filter(e => !extraGone.has(e.id)),
                removed: [...(state.removed ?? []), ...gone.filter(k => !k.startsWith('extra:'))],
              })
            }}
          >
            امسح المشطوب من القائمة
          </button>
        </div>
      )}
    </section>
  )
}
