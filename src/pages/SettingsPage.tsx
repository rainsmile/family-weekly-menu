import { useStore } from '../store/useStore'
import { Settings, RotateCcw, Heart } from 'lucide-react'
import { defaultRecipes } from '../data/recipes'

export default function SettingsPage() {
  const preferences = useStore((s) => s.preferences)
  const updatePreferences = useStore((s) => s.updatePreferences)
  const recipes = useStore((s) => s.recipes)

  const stats = {
    totalRecipes: recipes.length,
    enabledRecipes: recipes.filter((r) => r.enabled).length,
    breakfast: recipes.filter((r) => r.category === '早餐').length,
    universal: recipes.filter((r) => r.category === '通用').length,
  }

  const handleResetRecipes = () => {
    if (confirm('确定恢复默认菜谱？这将覆盖当前所有菜谱数据。')) {
      useStore.setState({ recipes: defaultRecipes })
    }
  }

  const preferenceItems: {
    key: keyof typeof preferences
    label: string
    desc: string
    emoji: string
  }[] = [
    { key: 'hasKids', label: '家有儿童', desc: '优先选择适合儿童的菜品', emoji: '👶' },
    { key: 'hasElderly', label: '家有老人', desc: '优先选择适合老人的菜品', emoji: '👴' },
    { key: 'preferLight', label: '偏好清淡', desc: '减少辛辣、重口味菜品', emoji: '🥗' },
    { key: 'noSpicy', label: '完全不吃辣', desc: '排除所有辣味菜品', emoji: '🚫' },
    { key: 'preferQuick', label: '偏好快手菜', desc: '优先选择烹饪时间短的菜', emoji: '⚡' },
    { key: 'breakfastSimple', label: '早餐偏简单', desc: '早餐只选简单快捷的', emoji: '🌅' },
  ]

  return (
    <div className="space-y-5 max-w-lg animate-fade-in">
      <div>
        <h2 className="text-xl font-bold text-gradient">设置</h2>
        <p className="text-sm text-gray-400 mt-0.5">家庭偏好和系统设置</p>
      </div>

      {/* Family preferences */}
      <div className="glass rounded-2xl border border-white/40 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-white/30">
          <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
            <Heart size={14} className="text-warm-500" />
            家庭口味偏好
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">这些设置会影响菜单的随机生成结果</p>
        </div>
        {preferenceItems.map(({ key, label, desc, emoji }, i) => (
          <div
            key={key}
            className="flex items-center justify-between px-5 py-3.5 border-b border-white/20 last:border-b-0 hover:bg-white/30 transition-all animate-fade-in"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <div className="flex items-center gap-3">
              <span className="text-lg">{emoji}</span>
              <div>
                <div className="text-sm font-medium text-gray-700">{label}</div>
                <div className="text-xs text-gray-400">{desc}</div>
              </div>
            </div>
            <button
              onClick={() => updatePreferences({ [key]: !preferences[key] })}
              className={`w-11 h-6 rounded-full relative transition-all duration-300 shrink-0 cursor-pointer ${
                preferences[key]
                  ? 'bg-gradient-to-r from-warm-500 to-warm-400 shadow-sm shadow-warm-500/20'
                  : 'bg-gray-200'
              }`}
            >
              <div
                className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-all duration-300 ${
                  preferences[key] ? 'translate-x-5.5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        ))}
      </div>

      {/* Stats */}
      <div className="glass rounded-2xl border border-white/40 p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">数据统计</h3>
        <div className="grid grid-cols-2 gap-3">
          <StatCard label="总菜谱" value={stats.totalRecipes} color="warm" />
          <StatCard label="已启用" value={stats.enabledRecipes} color="sage" />
          <StatCard label="早餐菜谱" value={stats.breakfast} color="warm" />
          <StatCard label="通用菜谱" value={stats.universal} color="sage" />
        </div>
      </div>

      {/* Reset */}
      <div className="glass rounded-2xl border border-white/40 p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">数据管理</h3>
        <button
          onClick={handleResetRecipes}
          className="flex items-center gap-1.5 px-4 py-2.5 border border-red-200/60 text-red-500 rounded-xl text-sm hover:bg-red-50/50 transition-all cursor-pointer active:scale-95"
        >
          <RotateCcw size={14} />
          恢复默认菜谱
        </button>
      </div>

      {/* About */}
      <div className="glass rounded-2xl border border-white/40 p-5">
        <div className="flex items-center gap-2 mb-2">
          <Settings size={16} className="text-warm-400" />
          <h3 className="text-sm font-semibold text-gray-700">关于</h3>
        </div>
        <p className="text-xs text-gray-400 leading-relaxed">
          家庭菜单系统 v2.0<br />
          一个简单温馨的家庭每周菜单规划工具。<br />
          数据保存在浏览器本地，刷新不丢失。
        </p>
      </div>
    </div>
  )
}

function StatCard({ label, value, color }: { label: string; value: number; color: 'warm' | 'sage' }) {
  return (
    <div className={`rounded-xl p-3.5 ${
      color === 'warm' ? 'bg-warm-50/60 border border-warm-100/40' : 'bg-sage-50/60 border border-sage-100/40'
    }`}>
      <div className={`text-2xl font-bold ${color === 'warm' ? 'text-warm-600' : 'text-sage-600'}`}>{value}</div>
      <div className="text-xs text-gray-400 mt-0.5">{label}</div>
    </div>
  )
}
