import { useState, useMemo } from 'react'
import { X, Search, ChevronRight } from 'lucide-react'
import type { Recipe } from '../types'
import { useStore } from '../store/useStore'
import { getReplacementCandidates } from '../utils/menuGenerator'
import type { SlotType } from '../utils/menuGenerator'

interface Props {
  isOpen: boolean
  onClose: () => void
  slotType: SlotType
  title: string
  onSelect: (recipeId: string) => void
}

export default function RecipePickerModal({ isOpen, onClose, slotType, title, onSelect }: Props) {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const recipes = useStore((s) => s.recipes)
  const preferences = useStore((s) => s.preferences)
  const currentMenu = useStore((s) => s.currentMenu)

  const candidates = useMemo(() => {
    if (!currentMenu) return recipes.filter((r) => r.enabled)
    return getReplacementCandidates(recipes, slotType, preferences, currentMenu)
  }, [recipes, slotType, preferences, currentMenu])

  const types = useMemo(() => {
    const set = new Set(candidates.map((r) => r.type))
    return Array.from(set)
  }, [candidates])

  const filtered = useMemo(() => {
    return candidates.filter((r) => {
      if (search && !r.name.includes(search) && !r.ingredients.some((i) => i.includes(search))) {
        return false
      }
      if (typeFilter && r.type !== typeFilter) return false
      return true
    })
  }, [candidates, search, typeFilter])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 glass-dark" onClick={onClose} />
      <div className="relative w-full sm:max-w-lg max-h-[80vh] flex flex-col animate-slide-up mx-4 mb-0 sm:mb-0">
        <div className="glass-strong rounded-t-3xl sm:rounded-2xl border border-white/40 shadow-2xl shadow-black/10 flex flex-col max-h-[80vh]">
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/30">
            <h3 className="text-base font-bold text-gray-800">{title}</h3>
            <button onClick={onClose} className="p-1.5 hover:bg-white/60 rounded-full cursor-pointer transition-all active:scale-90">
              <X size={18} className="text-gray-400" />
            </button>
          </div>

          <div className="px-5 py-3 space-y-2.5 border-b border-white/20">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜索菜名或食材..."
                className="w-full pl-9 pr-4 py-2.5 text-sm glass rounded-xl border border-white/40 focus:outline-none focus:border-warm-300 focus:ring-2 focus:ring-warm-200/30"
              />
            </div>
            <div className="flex gap-1.5 flex-wrap">
              <button
                onClick={() => setTypeFilter('')}
                className={`px-3 py-1.5 text-xs rounded-full transition-all cursor-pointer ${
                  !typeFilter ? 'bg-gradient-to-r from-warm-500 to-warm-400 text-white shadow-sm shadow-warm-500/20' : 'bg-white/50 text-gray-500 hover:bg-white/80'
                }`}
              >
                全部
              </button>
              {types.map((t) => (
                <button
                  key={t}
                  onClick={() => setTypeFilter(t === typeFilter ? '' : t)}
                  className={`px-3 py-1.5 text-xs rounded-full transition-all cursor-pointer ${
                    typeFilter === t ? 'bg-gradient-to-r from-warm-500 to-warm-400 text-white shadow-sm shadow-warm-500/20' : 'bg-white/50 text-gray-500 hover:bg-white/80'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-2">
            {filtered.length === 0 ? (
              <div className="text-center text-gray-400 text-sm py-8">没有找到合适的菜品</div>
            ) : (
              filtered.map((recipe, i) => (
                <RecipeOption key={recipe.id} recipe={recipe} index={i} onSelect={onSelect} onClose={onClose} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function RecipeOption({ recipe, index, onSelect, onClose }: { recipe: Recipe; index: number; onSelect: (id: string) => void; onClose: () => void }) {
  return (
    <button
      onClick={() => { onSelect(recipe.id); onClose() }}
      className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-white/50 transition-all text-left cursor-pointer active:scale-[0.98] animate-fade-in"
      style={{ animationDelay: `${index * 20}ms` }}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-800">{recipe.name}</span>
          {recipe.type === '火锅' && (
            <span className="text-xs px-1.5 py-0.5 bg-gradient-to-r from-red-100 to-orange-100 text-red-500 rounded-full font-medium">火锅</span>
          )}
          <span className="text-xs text-gray-400">{recipe.cookingTime}分钟</span>
        </div>
        <div className="flex items-center gap-1.5 mt-1">
          <span className="text-xs px-1.5 py-0.5 bg-warm-50/80 text-warm-600 rounded">{recipe.type}</span>
          {recipe.flavors.map(f => (
            <span key={f} className="text-xs text-gray-400">{f}</span>
          ))}
        </div>
      </div>
      <ChevronRight size={16} className="text-gray-200 shrink-0" />
    </button>
  )
}
