import { useMemo, useState } from 'react'
import {
  ShoppingCart,
  Check,
  RotateCcw,
  Printer,
  ChevronDown,
  ChevronRight,
  Package,
} from 'lucide-react'
import { useStore } from '../store/useStore'
import type { IngredientCategory } from '../types'

const categoryEmojis: Record<IngredientCategory, string> = {
  '肉类': '🥩',
  '水产类': '🐟',
  '蛋奶类': '🥚',
  '蔬菜类': '🥬',
  '豆制品': '🫘',
  '主食类': '🍚',
  '干货类': '🌰',
  '火锅类': '🍲',
  '调味类': '🧂',
  '水果类': '🍎',
}

export default function ShoppingPage() {
  const currentMenu = useStore((s) => s.currentMenu)
  const getShoppingList = useStore((s) => s.getShoppingList)
  const purchasedItems = useStore((s) => s.purchasedItems)
  const togglePurchased = useStore((s) => s.togglePurchased)
  const clearPurchased = useStore((s) => s.clearPurchased)

  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set())

  const items = useMemo(() => getShoppingList(), [getShoppingList, currentMenu])

  const grouped = useMemo(() => {
    const map = new Map<IngredientCategory, typeof items>()
    for (const item of items) {
      const group = map.get(item.category) || []
      group.push(item)
      map.set(item.category, group)
    }
    return Array.from(map.entries())
  }, [items])

  const stats = useMemo(() => {
    const total = items.length
    const purchased = items.filter((i) => purchasedItems[i.name]).length
    return { total, purchased, percentage: total ? Math.round((purchased / total) * 100) : 0 }
  }, [items, purchasedItems])

  const toggleGroup = (cat: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev)
      if (next.has(cat)) next.delete(cat)
      else next.add(cat)
      return next
    })
  }

  if (!currentMenu) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
        <div className="w-28 h-28 glass rounded-full flex items-center justify-center mb-6 shadow-lg shadow-warm-200/20 animate-float">
          <ShoppingCart size={44} className="text-warm-400" />
        </div>
        <h2 className="text-xl font-bold text-gray-700 mb-2">还没有菜单</h2>
        <p className="text-gray-400 text-sm">请先在首页生成本周菜单</p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
        <div>
          <h2 className="text-xl font-bold text-gradient">买菜清单</h2>
          <p className="text-sm text-gray-400 mt-0.5">
            {currentMenu.weekLabel} · 共 {stats.total} 种食材
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={clearPurchased}
            className="flex items-center gap-1.5 px-3 py-2 glass border border-white/40 text-gray-500 rounded-xl text-sm hover:border-gray-300/60 transition-all cursor-pointer active:scale-95"
          >
            <RotateCcw size={14} />
            重置
          </button>
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-2 glass border border-white/40 text-gray-500 rounded-xl text-sm hover:border-gray-300/60 transition-all cursor-pointer active:scale-95"
          >
            <Printer size={14} />
            打印
          </button>
        </div>
      </div>

      {/* Progress */}
      <div className="glass rounded-2xl border border-white/40 p-5 animate-fade-in" style={{ animationDelay: '100ms' }}>
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-gray-600 flex items-center gap-1.5">
            <Package size={14} className="text-warm-500" />
            采购进度
          </span>
          <span className="text-sm font-bold text-warm-600">{stats.purchased} / {stats.total}</span>
        </div>
        <div className="w-full h-3 bg-gray-100/80 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ease-out ${
              stats.percentage === 100 ? 'bg-sage-400' : 'progress-gradient'
            }`}
            style={{ width: `${stats.percentage}%` }}
          />
        </div>
        {stats.percentage === 100 && (
          <p className="text-xs text-sage-600 mt-2 font-medium animate-bounce-in">
            全部采购完成！
          </p>
        )}
      </div>

      {/* Grouped list */}
      <div className="space-y-3">
        {grouped.map(([category, categoryItems], groupIndex) => {
          const collapsed = collapsedGroups.has(category)
          const purchasedCount = categoryItems.filter((i) => purchasedItems[i.name]).length
          const allDone = purchasedCount === categoryItems.length

          return (
            <div
              key={category}
              className="glass rounded-2xl border border-white/40 overflow-hidden animate-fade-in card-interactive"
              style={{ animationDelay: `${(groupIndex + 1) * 60}ms` }}
            >
              {/* Group header */}
              <button
                onClick={() => toggleGroup(category)}
                className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/30 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-lg">{categoryEmojis[category] || '📦'}</span>
                  <span className={`text-sm font-semibold transition-all ${allDone ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                    {category}
                  </span>
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                    allDone ? 'bg-sage-100 text-sage-600' : 'bg-gray-100/80 text-gray-400'
                  }`}>
                    {purchasedCount}/{categoryItems.length}
                  </span>
                </div>
                <div className={`transition-transform duration-200 ${collapsed ? '' : 'rotate-0'}`}>
                  {collapsed ? (
                    <ChevronRight size={16} className="text-gray-300" />
                  ) : (
                    <ChevronDown size={16} className="text-gray-300" />
                  )}
                </div>
              </button>

              {/* Items */}
              {!collapsed && (
                <div className="border-t border-white/30">
                  {categoryItems.map((item, i) => {
                    const done = purchasedItems[item.name]
                    return (
                      <div
                        key={item.name}
                        onClick={() => togglePurchased(item.name)}
                        className={`flex items-center gap-3 px-4 py-3 transition-all cursor-pointer select-none animate-fade-in ${
                          done ? 'bg-sage-50/30' : 'hover:bg-white/40'
                        }`}
                        style={{ animationDelay: `${i * 30}ms` }}
                      >
                        <div
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all duration-300 ${
                            done
                              ? 'bg-sage-400 border-sage-400 shadow-sm shadow-sage-400/30'
                              : 'border-gray-200 hover:border-warm-300 hover:shadow-sm'
                          }`}
                        >
                          {done && <Check size={12} className="text-white animate-check-pop" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className={`text-sm transition-all duration-300 ${done ? 'text-gray-400 line-through' : 'text-gray-700 font-medium'}`}>
                            {item.name}
                          </span>
                          <span className="text-xs text-gray-300 ml-2">
                            x{item.count}
                          </span>
                        </div>
                        <div className="text-xs text-gray-300 truncate max-w-[140px] hidden sm:block">
                          {item.recipes.join('、')}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
