import { NavLink, Outlet } from 'react-router-dom'
import { useState } from 'react'
import {
  CalendarDays,
  ChefHat,
  ShoppingCart,
  History,
  Settings,
  Shuffle,
} from 'lucide-react'
import { useStore } from '../store/useStore'
import RecipeDetailModal from './RecipeDetailModal'
import type { Recipe } from '../types'

const navItems = [
  { to: '/', icon: CalendarDays, label: '本周菜单' },
  { to: '/recipes', icon: ChefHat, label: '菜谱库' },
  { to: '/shopping', icon: ShoppingCart, label: '买菜清单' },
  { to: '/history', icon: History, label: '历史菜单' },
  { to: '/settings', icon: Settings, label: '设置' },
]

export default function Layout() {
  const recipes = useStore((s) => s.recipes)
  const [randomRecipe, setRandomRecipe] = useState<Recipe | null>(null)
  const [isSpinning, setIsSpinning] = useState(false)

  const randomPick = () => {
    const enabled = recipes.filter((r) => r.enabled && r.category !== '早餐')
    if (enabled.length === 0) return
    setIsSpinning(true)
    // 快速闪烁效果
    let count = 0
    const interval = setInterval(() => {
      const pick = enabled[Math.floor(Math.random() * enabled.length)]
      setRandomRecipe(pick)
      count++
      if (count > 8) {
        clearInterval(interval)
        setIsSpinning(false)
      }
    }, 100)
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header - 毛玻璃效果 */}
      <header className="glass-strong border-b border-white/30 sticky top-0 z-40 shadow-sm shadow-warm-200/10">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="text-2xl animate-float">🍳</span>
            <h1 className="text-lg font-bold text-gradient">家庭菜单</h1>
          </div>
          <button
            onClick={randomPick}
            className="flex items-center gap-1.5 px-4 py-1.5 text-sm bg-gradient-to-r from-warm-100 to-warm-200/80 hover:from-warm-200 hover:to-warm-300/80 text-warm-700 rounded-full transition-all duration-300 cursor-pointer shadow-sm hover:shadow-md hover:shadow-warm-200/30 active:scale-95"
          >
            <Shuffle size={14} className={isSpinning ? 'animate-spin' : ''} />
            今天吃什么
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6">
        <Outlet />
      </main>

      {/* Bottom nav - 毛玻璃效果 */}
      <nav className="glass-strong border-t border-white/30 sticky bottom-0 z-40 shadow-[0_-4px_20px_-5px_rgba(0,0,0,0.05)] md:relative">
        <div className="max-w-6xl mx-auto flex justify-around">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `group flex flex-col items-center py-2 px-3 text-xs transition-all duration-300 relative ${
                  isActive
                    ? 'text-warm-600 font-medium'
                    : 'text-gray-400 hover:text-warm-500'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-gradient-to-r from-warm-400 to-warm-500 rounded-full" />
                  )}
                  <Icon size={20} className={`transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110 group-hover:-translate-y-0.5'}`} />
                  <span className="mt-0.5">{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* 随机推荐弹窗 */}
      <RecipeDetailModal
        recipe={randomRecipe}
        onClose={() => setRandomRecipe(null)}
      />
    </div>
  )
}
