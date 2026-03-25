import { X, Clock, ChefHat, Flame, Users, Leaf } from 'lucide-react'
import type { Recipe } from '../types'
import { isMeatDish } from '../utils/menuGenerator'

interface Props {
  recipe: Recipe | null
  onClose: () => void
}

export default function RecipeDetailModal({ recipe, onClose }: Props) {
  if (!recipe) return null

  const isMeat = isMeatDish(recipe)

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* 毛玻璃遮罩 */}
      <div className="absolute inset-0 glass-dark" onClick={onClose} />

      {/* 弹窗内容 */}
      <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto mx-4 mb-0 sm:mb-0 animate-slide-up">
        <div className="glass-strong rounded-t-3xl sm:rounded-2xl border border-white/40 shadow-2xl shadow-black/10">
          {/* 顶部渐变装饰条 */}
          <div className={`h-1.5 rounded-t-3xl sm:rounded-t-2xl ${
            recipe.type === '火锅'
              ? 'bg-gradient-to-r from-red-400 via-orange-400 to-red-500'
              : isMeat
                ? 'bg-gradient-to-r from-warm-400 via-warm-300 to-warm-500'
                : 'bg-gradient-to-r from-sage-400 via-sage-300 to-sage-500'
          }`} />

          <div className="p-6">
            {/* 头部 */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-800 mb-2">{recipe.name}</h3>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs px-2 py-0.5 bg-warm-100/80 text-warm-700 rounded-full font-medium">{recipe.category}</span>
                  <span className="text-xs px-2 py-0.5 bg-sage-100/80 text-sage-700 rounded-full font-medium">{recipe.type}</span>
                  <span className="text-xs px-2 py-0.5 bg-gray-100/80 text-gray-600 rounded-full">{recipe.difficulty}</span>
                  <span className="flex items-center gap-0.5 text-xs text-gray-500">
                    <Clock size={11} />
                    {recipe.cookingTime}分钟
                  </span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-white/60 rounded-full cursor-pointer transition-all duration-200 active:scale-90"
              >
                <X size={18} className="text-gray-400" />
              </button>
            </div>

            {/* 口味 & 标签 */}
            <div className="flex gap-1.5 flex-wrap mb-4">
              {recipe.flavors.map(f => (
                <span key={f} className="text-xs px-2 py-0.5 bg-white/60 text-gray-500 rounded-full border border-gray-100/50">
                  {f}
                </span>
              ))}
              {recipe.kidFriendly && (
                <span className="flex items-center gap-0.5 text-xs px-2 py-0.5 bg-blue-50/80 text-blue-500 rounded-full">
                  <Users size={10} />
                  适合儿童
                </span>
              )}
              {recipe.elderFriendly && (
                <span className="flex items-center gap-0.5 text-xs px-2 py-0.5 bg-purple-50/80 text-purple-500 rounded-full">
                  <Users size={10} />
                  适合老人
                </span>
              )}
            </div>

            {/* 食材卡片 */}
            <div className="mb-5">
              <h4 className="text-sm font-semibold text-gray-700 mb-2.5 flex items-center gap-1.5">
                <Leaf size={14} className="text-sage-500" />
                所需食材
              </h4>
              <div className="flex gap-2 flex-wrap">
                {recipe.ingredients.map((ing, i) => (
                  <span
                    key={ing}
                    className="text-xs px-2.5 py-1.5 bg-gradient-to-br from-warm-50 to-warm-100/80 text-warm-800 rounded-lg border border-warm-200/40 shadow-sm animate-fade-in"
                    style={{ animationDelay: `${i * 40}ms` }}
                  >
                    {ing}
                  </span>
                ))}
              </div>
            </div>

            {/* 烹饪步骤 */}
            {recipe.steps.length > 0 && (
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-1.5">
                  <ChefHat size={14} className="text-warm-500" />
                  烹饪步骤
                </h4>
                <div className="space-y-0">
                  {recipe.steps.map((step, i) => (
                    <div
                      key={i}
                      className="step-line animate-fade-in"
                      style={{ animationDelay: `${i * 60}ms` }}
                    >
                      <div className="flex gap-3 pb-4">
                        <div className="shrink-0 w-5 h-5 rounded-full bg-gradient-to-br from-warm-400 to-warm-500 text-white text-xs font-bold flex items-center justify-center shadow-sm shadow-warm-400/30 mt-0.5">
                          {i + 1}
                        </div>
                        <div className="flex-1 text-sm text-gray-600 leading-relaxed bg-white/40 rounded-lg px-3 py-2 border border-white/60">
                          {step}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {recipe.notes && (
              <div className="flex items-start gap-2 text-xs text-gray-400 bg-white/40 rounded-lg p-3 border border-gray-100/50">
                <Flame size={12} className="text-warm-400 mt-0.5 shrink-0" />
                <span>{recipe.notes}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
