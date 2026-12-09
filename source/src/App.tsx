import { StoreProvider, useStore } from './store.tsx'
import { useEffect, useState } from 'react'
import { useTheme } from './hooks/useTheme.ts'
import WeekPlan from './components/WeekPlan.tsx'
import ShoppingList from './components/ShoppingList.tsx'
import Dishes from './components/Dishes.tsx'
import Logo from './components/Logo.tsx'
import type { AppState } from './types.ts'

const TABS: { id: AppState['tab']; label: string }[] = [
  { id: 'plan', label: 'خطة الأسبوع' },
  { id: 'shopping', label: 'قائمة المشتريات' },
  { id: 'dishes', label: 'الأطباق' },
]

function Shell() {
  const { state, patch } = useStore()
  const { theme, toggle } = useTheme()
  const [updateReady, setUpdateReady] = useState(false)

  useEffect(() => {
    const onUpdate = () => setUpdateReady(true)
    window.addEventListener('app:sw-updated', onUpdate)
    return () => window.removeEventListener('app:sw-updated', onUpdate)
  }, [])

  return (
    <div className="app">
      {updateReady && (
        <div className="update-banner" role="status">
          <span>نسخة جديدة متاحة</span>
          <button onClick={() => window.location.reload()}>تحديث الآن</button>
        </div>
      )}
      <header className="app-header">
        <div className="brand">
          <Logo />
          <div className="brand-text">
            <span className="brand-name">سفرة</span>
            <span className="brand-tag">خطة الأسبوع وقائمة المشتريات في مكان واحد</span>
          </div>
        </div>
        <button
          className="theme-toggle"
          onClick={toggle}
          aria-label={theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'}
        >
          {theme === 'dark' ? '☀︎' : '☾'}
        </button>
      </header>

      <div className="title-bar">
        <input
          className="week-title"
          value={state.weekTitle}
          onChange={e => patch({ weekTitle: e.target.value })}
          placeholder="اسم الأسبوع (مثال: أسبوع ٢ ديسمبر)"
          maxLength={48}
          aria-label="اسم الأسبوع"
        />
      </div>

      <nav className="tabs" aria-label="أقسام التطبيق">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`tab${state.tab === t.id ? ' active' : ''}`}
            onClick={() => patch({ tab: t.id })}
            aria-current={state.tab === t.id ? 'page' : undefined}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main className="app-main">
        {state.tab === 'plan' && <WeekPlan />}
        {state.tab === 'shopping' && <ShoppingList />}
        {state.tab === 'dishes' && <Dishes />}
      </main>

      <footer className="app-footer">
        <span>مجاني · بدون تسجيل · بياناتك على جهازك · يعمل أوفلاين · <a href={`${import.meta.env.BASE_URL}NOTICE.txt`} target="_blank" rel="noopener noreferrer">إشعار المصادر</a> · <a href={`${import.meta.env.BASE_URL}LICENSE`} target="_blank" rel="noopener noreferrer">الترخيص</a></span>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  )
}
