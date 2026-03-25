import { useState, useMemo } from 'react'
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
  ChefHat,
  Filter,
  Clock,
} from 'lucide-react'
import { useStore } from '../store/useStore'
import type {
  Recipe,
  MealCategory,
  DishType,
  FlavorTag,
  Difficulty,
} from '../types'

const categories: MealCategory[] = ['早餐', '午餐', '晚餐', '通用']
const dishTypes: DishType[] = ['家常菜', '面食', '汤类', '快手菜', '凉菜', '主食', '粥类', '蛋奶类', '炒菜', '炖菜', '蒸菜', '小吃', '火锅']
const flavors: FlavorTag[] = ['清淡', '香辣', '微辣', '咸鲜', '酸甜', '甜味', '鲜香', '麻辣']
const difficulties: Difficulty[] = ['简单', '普通', '稍复杂']

const emptyRecipe: Omit<Recipe, 'id'> = {
  name: '',
  category: '通用',
  type: '家常菜',
  ingredients: [],
  kidFriendly: true,
  elderFriendly: true,
  cookingTime: 15,
  difficulty: '简单',
  flavors: [],
  steps: [],
  notes: '',
  enabled: true,
}

export default function RecipesPage() {
  const recipes = useStore((s) => s.recipes)
  const addRecipe = useStore((s) => s.addRecipe)
  const updateRecipe = useStore((s) => s.updateRecipe)
  const deleteRecipe = useStore((s) => s.deleteRecipe)

  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState<string>('')
  const [typeFilter, setTypeFilter] = useState<string>('')
  const [showFilters, setShowFilters] = useState(false)

  const [editing, setEditing] = useState<Recipe | null>(null)
  const [isNew, setIsNew] = useState(false)
  const [ingredientInput, setIngredientInput] = useState('')

  const filtered = useMemo(() => {
    return recipes.filter((r) => {
      if (search && !r.name.includes(search) && !r.ingredients.some((i) => i.includes(search))) return false
      if (catFilter && r.category !== catFilter) return false
      if (typeFilter && r.type !== typeFilter) return false
      return true
    })
  }, [recipes, search, catFilter, typeFilter])

  const stats = useMemo(() => ({
    total: recipes.length,
    enabled: recipes.filter((r) => r.enabled).length,
  }), [recipes])

  const openNew = () => {
    setEditing({ ...emptyRecipe, id: `custom_${Date.now()}` } as Recipe)
    setIsNew(true)
    setIngredientInput('')
  }

  const openEdit = (r: Recipe) => {
    setEditing({ ...r })
    setIsNew(false)
    setIngredientInput(r.ingredients.join('、'))
  }

  const handleSave = () => {
    if (!editing || !editing.name.trim()) return
    const ings = ingredientInput
      .split(/[、,，\s]+/)
      .map((s) => s.trim())
      .filter(Boolean)
    const updated = { ...editing, ingredients: ings }

    if (isNew) {
      addRecipe(updated)
    } else {
      updateRecipe(updated.id, updated)
    }
    setEditing(null)
  }

  const handleDelete = (id: string, name: string) => {
    if (confirm(`确定删除「${name}」吗？`)) {
      deleteRecipe(id)
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
        <div>
          <h2 className="text-xl font-bold text-gradient">菜谱库</h2>
          <p className="text-sm text-gray-400 mt-0.5">
            共 {stats.total} 道菜，{stats.enabled} 道已启用
          </p>
        </div>
        <button
          onClick={openNew}
          className="btn-glow flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-warm-500 to-warm-600 hover:from-warm-600 hover:to-warm-700 text-white rounded-xl text-sm font-medium shadow-sm shadow-warm-500/20 transition-all cursor-pointer active:scale-95"
        >
          <Plus size={16} />
          添加菜谱
        </button>
      </div>

      {/* Search & filters */}
      <div className="space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-300" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索菜名或食材..."
              className="w-full pl-9 pr-4 py-2.5 text-sm glass border border-white/40 rounded-xl focus:outline-none focus:border-warm-300 focus:ring-2 focus:ring-warm-200/30"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm transition-all cursor-pointer ${
              showFilters || catFilter || typeFilter
                ? 'bg-warm-100/80 border border-warm-300/60 text-warm-600'
                : 'glass border border-white/40 text-gray-500 hover:border-warm-200/60'
            }`}
          >
            <Filter size={15} />
            筛选
          </button>
        </div>

        {showFilters && (
          <div className="glass rounded-2xl border border-white/40 p-4 space-y-3 animate-fade-in">
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block font-medium">分类</label>
              <div className="flex gap-1.5 flex-wrap">
                <FilterChip label="全部" active={!catFilter} onClick={() => setCatFilter('')} />
                {categories.map((c) => (
                  <FilterChip key={c} label={c} active={catFilter === c} onClick={() => setCatFilter(c === catFilter ? '' : c)} />
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block font-medium">类型</label>
              <div className="flex gap-1.5 flex-wrap">
                <FilterChip label="全部" active={!typeFilter} onClick={() => setTypeFilter('')} />
                {dishTypes.map((t) => (
                  <FilterChip key={t} label={t} active={typeFilter === t} onClick={() => setTypeFilter(t === typeFilter ? '' : t)} />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Recipe list */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 animate-fade-in">
          <ChefHat size={40} className="mx-auto text-gray-200 mb-3" />
          <p className="text-gray-400 text-sm">没有找到菜谱</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((recipe, i) => (
            <div
              key={recipe.id}
              className={`glass rounded-2xl border border-white/40 p-4 card-interactive animate-fade-in ${
                !recipe.enabled ? 'opacity-50' : ''
              }`}
              style={{ animationDelay: `${i * 30}ms` }}
            >
              <div className="flex items-start justify-between mb-2.5">
                <div>
                  <h3 className="font-semibold text-gray-800">{recipe.name}</h3>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <span className="text-xs px-2 py-0.5 bg-warm-100/80 text-warm-700 rounded-full font-medium">{recipe.category}</span>
                    <span className="text-xs px-2 py-0.5 bg-sage-100/80 text-sage-700 rounded-full font-medium">{recipe.type}</span>
                    <span className="flex items-center gap-0.5 text-xs text-gray-400">
                      <Clock size={10} />
                      {recipe.cookingTime}分钟
                    </span>
                  </div>
                </div>
                <div className="flex gap-0.5">
                  <button onClick={() => openEdit(recipe)} className="p-1.5 hover:bg-white/60 rounded-lg cursor-pointer transition-all active:scale-90">
                    <Edit2 size={14} className="text-gray-400" />
                  </button>
                  <button onClick={() => handleDelete(recipe.id, recipe.name)} className="p-1.5 hover:bg-red-50/60 rounded-lg cursor-pointer transition-all active:scale-90">
                    <Trash2 size={14} className="text-gray-300 hover:text-red-400" />
                  </button>
                </div>
              </div>
              <div className="flex gap-1 flex-wrap mb-2">
                {recipe.flavors.map((f) => (
                  <span key={f} className="text-xs text-gray-500 bg-white/50 px-1.5 py-0.5 rounded-full border border-gray-100/50">{f}</span>
                ))}
              </div>
              <div className="text-xs text-gray-400 truncate">
                食材：{recipe.ingredients.join('、')}
              </div>
              <div className="flex items-center gap-2 mt-2.5 text-xs text-gray-400">
                {recipe.kidFriendly && <span className="bg-blue-50/60 px-1.5 py-0.5 rounded">👶儿童</span>}
                {recipe.elderFriendly && <span className="bg-purple-50/60 px-1.5 py-0.5 rounded">👴老人</span>}
                <span className="ml-auto px-1.5 py-0.5 bg-gray-50/60 rounded">{recipe.difficulty}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div className="absolute inset-0 glass-dark" onClick={() => setEditing(null)} />
          <div className="relative w-full max-w-md max-h-[85vh] overflow-y-auto animate-slide-up mx-4 mb-0 sm:mb-0">
            <div className="glass-strong rounded-t-3xl sm:rounded-2xl border border-white/40 shadow-2xl shadow-black/10 p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-base font-bold text-gray-800">
                  {isNew ? '添加菜谱' : '编辑菜谱'}
                </h3>
                <button onClick={() => setEditing(null)} className="p-1.5 hover:bg-white/60 rounded-full cursor-pointer transition-all active:scale-90">
                  <X size={18} className="text-gray-400" />
                </button>
              </div>

              <div className="space-y-4">
                <Field label="菜名">
                  <input
                    type="text"
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="input-field"
                    placeholder="如：番茄炒蛋"
                  />
                </Field>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="分类">
                    <select
                      value={editing.category}
                      onChange={(e) => setEditing({ ...editing, category: e.target.value as MealCategory })}
                      className="input-field"
                    >
                      {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </Field>
                  <Field label="类型">
                    <select
                      value={editing.type}
                      onChange={(e) => setEditing({ ...editing, type: e.target.value as DishType })}
                      className="input-field"
                    >
                      {dishTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </Field>
                </div>

                <Field label="主要食材（用顿号分隔）">
                  <input
                    type="text"
                    value={ingredientInput}
                    onChange={(e) => setIngredientInput(e.target.value)}
                    className="input-field"
                    placeholder="如：番茄、鸡蛋、葱"
                  />
                </Field>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="烹饪时长（分钟）">
                    <input
                      type="number"
                      value={editing.cookingTime}
                      onChange={(e) => setEditing({ ...editing, cookingTime: Number(e.target.value) })}
                      className="input-field"
                      min={1}
                    />
                  </Field>
                  <Field label="难度">
                    <select
                      value={editing.difficulty}
                      onChange={(e) => setEditing({ ...editing, difficulty: e.target.value as Difficulty })}
                      className="input-field"
                    >
                      {difficulties.map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </Field>
                </div>

                <Field label="口味标签">
                  <div className="flex gap-1.5 flex-wrap">
                    {flavors.map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => {
                          const has = editing.flavors.includes(f)
                          setEditing({
                            ...editing,
                            flavors: has ? editing.flavors.filter((x) => x !== f) : [...editing.flavors, f],
                          })
                        }}
                        className={`px-3 py-1.5 text-xs rounded-full transition-all cursor-pointer ${
                          editing.flavors.includes(f)
                            ? 'bg-gradient-to-r from-warm-500 to-warm-400 text-white shadow-sm shadow-warm-500/20'
                            : 'bg-white/50 text-gray-500 hover:bg-white/80'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </Field>

                <div className="flex gap-4 flex-wrap">
                  <Toggle
                    label="适合儿童"
                    checked={editing.kidFriendly}
                    onChange={(v) => setEditing({ ...editing, kidFriendly: v })}
                  />
                  <Toggle
                    label="适合老人"
                    checked={editing.elderFriendly}
                    onChange={(v) => setEditing({ ...editing, elderFriendly: v })}
                  />
                  <Toggle
                    label="启用"
                    checked={editing.enabled}
                    onChange={(v) => setEditing({ ...editing, enabled: v })}
                  />
                </div>

                <Field label="备注">
                  <input
                    type="text"
                    value={editing.notes}
                    onChange={(e) => setEditing({ ...editing, notes: e.target.value })}
                    className="input-field"
                    placeholder="可选"
                  />
                </Field>
              </div>

              <div className="flex gap-2 mt-6">
                <button
                  onClick={() => setEditing(null)}
                  className="flex-1 py-2.5 glass border border-white/40 text-gray-600 rounded-xl text-sm hover:bg-white/50 transition-all cursor-pointer active:scale-95"
                >
                  取消
                </button>
                <button
                  onClick={handleSave}
                  className="flex-1 py-2.5 bg-gradient-to-r from-warm-500 to-warm-600 hover:from-warm-600 hover:to-warm-700 text-white rounded-xl text-sm font-medium transition-all cursor-pointer active:scale-95 shadow-sm shadow-warm-500/20"
                >
                  保存
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs text-gray-500 mb-1.5 block font-medium">{label}</label>
      {children}
    </div>
  )
}

function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 text-xs rounded-full transition-all cursor-pointer ${
        active ? 'bg-gradient-to-r from-warm-500 to-warm-400 text-white shadow-sm shadow-warm-500/20' : 'bg-white/50 text-gray-500 hover:bg-white/80'
      }`}
    >
      {label}
    </button>
  )
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer select-none">
      <div
        onClick={() => onChange(!checked)}
        className={`w-10 h-5.5 rounded-full relative transition-all duration-300 ${
          checked ? 'bg-gradient-to-r from-warm-500 to-warm-400 shadow-sm shadow-warm-500/20' : 'bg-gray-200'
        }`}
      >
        <div
          className={`absolute top-0.5 w-4.5 h-4.5 bg-white rounded-full shadow-sm transition-all duration-300 ${
            checked ? 'translate-x-5' : 'translate-x-0.5'
          }`}
        />
      </div>
      <span className="text-xs text-gray-600">{label}</span>
    </label>
  )
}
