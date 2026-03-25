import { useMemo } from 'react'
import {
  History,
  Star,
  Copy,
  Trash2,
  CalendarDays,
  Flame,
  TrendingUp,
} from 'lucide-react'
import { useStore } from '../store/useStore'
import type { DinnerMeal } from '../types'

export default function HistoryPage() {
  const menuHistory = useStore((s) => s.menuHistory)
  const recipes = useStore((s) => s.recipes)
  const loadFromHistory = useStore((s) => s.loadFromHistory)
  const toggleFavorite = useStore((s) => s.toggleFavorite)
  const deleteHistory = useStore((s) => s.deleteHistory)

  const getName = (id: string | null) => {
    if (!id) return '—'
    return recipes.find((r) => r.id === id)?.name || '?'
  }

  const getMealPreview = (meal: DinnerMeal) => {
    if (meal.isHotpot) return getName(meal.dish1.recipeId)
    return getName(meal.dish1.recipeId)
  }

  const stats = useMemo(() => {
    const recipeCount = new Map<string, number>()
    for (const menu of menuHistory) {
      for (const day of menu.days) {
        if (day.breakfast.recipeId) recipeCount.set(day.breakfast.recipeId, (recipeCount.get(day.breakfast.recipeId) || 0) + 1)
        for (const meal of [day.lunch, day.dinner]) {
          if (meal.dish1.recipeId) recipeCount.set(meal.dish1.recipeId, (recipeCount.get(meal.dish1.recipeId) || 0) + 1)
          if (!meal.isHotpot) {
            if (meal.dish2.recipeId) recipeCount.set(meal.dish2.recipeId, (recipeCount.get(meal.dish2.recipeId) || 0) + 1)
            if (meal.soup.recipeId) recipeCount.set(meal.soup.recipeId, (recipeCount.get(meal.soup.recipeId) || 0) + 1)
          }
        }
      }
    }
    const sorted = Array.from(recipeCount.entries()).sort((a, b) => b[1] - a[1])
    return sorted.slice(0, 5).map(([id, count]) => ({
      name: getName(id),
      count,
    }))
  }, [menuHistory, recipes])

  if (menuHistory.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
        <div className="w-28 h-28 glass rounded-full flex items-center justify-center mb-6 shadow-lg shadow-warm-200/20 animate-float">
          <History size={44} className="text-warm-400" />
        </div>
        <h2 className="text-xl font-bold text-gray-700 mb-2">暂无历史记录</h2>
        <p className="text-gray-400 text-sm">生成菜单后点击「保存」即可记录</p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="animate-fade-in">
        <h2 className="text-xl font-bold text-gradient">历史菜单</h2>
        <p className="text-sm text-gray-400 mt-0.5">共 {menuHistory.length} 份历史记录</p>
      </div>

      {stats.length > 0 && (
        <div className="glass rounded-2xl border border-white/40 p-5 animate-fade-in" style={{ animationDelay: '80ms' }}>
          <h3 className="text-sm font-semibold text-gray-600 mb-3 flex items-center gap-1.5">
            <TrendingUp size={14} className="text-warm-500" />
            最常出现的菜品
          </h3>
          <div className="flex gap-2 flex-wrap">
            {stats.map(({ name, count }, i) => (
              <div
                key={name}
                className="flex items-center gap-2 px-3 py-2 bg-gradient-to-br from-warm-50/80 to-warm-100/40 rounded-xl border border-warm-200/30 animate-fade-in"
                style={{ animationDelay: `${(i + 1) * 60}ms` }}
              >
                <span className={`text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center ${
                  i === 0 ? 'bg-warm-500 text-white' : 'bg-warm-200 text-warm-700'
                }`}>
                  {i + 1}
                </span>
                <span className="text-sm font-medium text-gray-700">{name}</span>
                <span className="text-xs text-gray-400">x{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-3">
        {menuHistory.map((menu, menuIndex) => (
          <div
            key={menu.id}
            className="glass rounded-2xl border border-white/40 overflow-hidden card-interactive animate-fade-in"
            style={{ animationDelay: `${(menuIndex + 2) * 60}ms` }}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/30">
              <div className="flex items-center gap-2.5">
                <CalendarDays size={16} className="text-warm-400" />
                <span className="text-sm font-semibold text-gray-700">{menu.weekLabel}</span>
                {menu.isFavorite && <Star size={14} className="text-yellow-400 fill-yellow-400" />}
              </div>
              <div className="flex gap-0.5">
                <button
                  onClick={() => toggleFavorite(menu.id)}
                  className="p-2 hover:bg-white/50 rounded-lg cursor-pointer transition-all active:scale-90"
                  title="收藏"
                >
                  <Star size={14} className={`transition-all ${menu.isFavorite ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                </button>
                <button
                  onClick={() => { loadFromHistory(menu.id); alert('已载入为当前菜单！') }}
                  className="p-2 hover:bg-sage-50/60 rounded-lg cursor-pointer transition-all active:scale-90"
                  title="复用"
                >
                  <Copy size={14} className="text-gray-400" />
                </button>
                <button
                  onClick={() => { if (confirm('确定删除这份历史菜单？')) deleteHistory(menu.id) }}
                  className="p-2 hover:bg-red-50/60 rounded-lg cursor-pointer transition-all active:scale-90"
                  title="删除"
                >
                  <Trash2 size={14} className="text-gray-300" />
                </button>
              </div>
            </div>

            <div className="px-5 py-3 overflow-x-auto">
              <div className="grid grid-cols-7 gap-2 text-xs min-w-[500px]">
                {menu.days.map((day) => (
                  <div key={day.date} className="min-w-0">
                    <div className="font-semibold text-gray-500 mb-1">{day.dayOfWeek}</div>
                    <div className="text-gray-500 truncate flex items-center gap-0.5">
                      {day.lunch.isHotpot && <Flame size={10} className="text-red-400 shrink-0" />}
                      <span className="truncate">{getMealPreview(day.lunch)}</span>
                    </div>
                    <div className="text-gray-400 truncate flex items-center gap-0.5">
                      {day.dinner.isHotpot && <Flame size={10} className="text-red-400 shrink-0" />}
                      <span className="truncate">{getMealPreview(day.dinner)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="px-5 py-2.5 bg-white/20 text-xs text-gray-400 border-t border-white/20">
              创建于 {new Date(menu.createdAt).toLocaleDateString('zh-CN')}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
