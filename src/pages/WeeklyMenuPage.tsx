import { useState, useCallback } from 'react'
import {
  RefreshCw,
  Lock,
  Unlock,
  ArrowRightLeft,
  Sparkles,
  MessageSquare,
  Save,
  CalendarDays,
  Flame,
} from 'lucide-react'
import { useStore } from '../store/useStore'
import type { DinnerMeal, Recipe } from '../types'
import type { SlotType } from '../utils/menuGenerator'
import RecipePickerModal from '../components/RecipePickerModal'
import RecipeDetailModal from '../components/RecipeDetailModal'

export default function WeeklyMenuPage() {
  const currentMenu = useStore((s) => s.currentMenu)
  const recipes = useStore((s) => s.recipes)
  const generateMenu = useStore((s) => s.generateMenu)
  const regenerateMenu = useStore((s) => s.regenerateMenu)
  const replaceBreakfast = useStore((s) => s.replaceBreakfast)
  const replaceDinnerSlot = useStore((s) => s.replaceDinnerSlot)
  const toggleBreakfastLock = useStore((s) => s.toggleBreakfastLock)
  const toggleDinnerSlotLock = useStore((s) => s.toggleDinnerSlotLock)
  const setDayNote = useStore((s) => s.setDayNote)
  const saveToHistory = useStore((s) => s.saveToHistory)

  const [pickerOpen, setPickerOpen] = useState(false)
  const [pickerConfig, setPickerConfig] = useState<{
    slotType: SlotType
    title: string
    onSelect: (recipeId: string) => void
  }>({ slotType: 'meat', title: '', onSelect: () => {} })

  const [detailRecipe, setDetailRecipe] = useState<Recipe | null>(null)

  const [noteEditing, setNoteEditing] = useState<number | null>(null)
  const [noteText, setNoteText] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [saved, setSaved] = useState(false)

  const getName = useCallback(
    (id: string | null) => {
      if (!id) return '未安排'
      return recipes.find((r) => r.id === id)?.name || '未知'
    },
    [recipes]
  )

  const doGenerate = (full: boolean) => {
    setIsGenerating(true)
    setTimeout(() => {
      if (full) regenerateMenu()
      else generateMenu()
      setIsGenerating(false)
    }, 400)
  }

  const openPicker = (slotType: SlotType, title: string, onSelect: (id: string) => void) => {
    setPickerConfig({ slotType, title, onSelect })
    setPickerOpen(true)
  }

  const handleSave = () => {
    saveToHistory()
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  // 空状态
  if (!currentMenu) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
        <div className="w-28 h-28 glass rounded-full flex items-center justify-center mb-6 shadow-lg shadow-warm-200/20 animate-float">
          <CalendarDays size={44} className="text-warm-400" />
        </div>
        <h2 className="text-xl font-bold text-gray-700 mb-2">还没有本周菜单</h2>
        <p className="text-gray-400 text-sm mb-8">点击下方按钮，一键生成本周菜单</p>
        <button
          onClick={() => doGenerate(true)}
          disabled={isGenerating}
          className="btn-glow flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-warm-500 to-warm-600 hover:from-warm-600 hover:to-warm-700 text-white rounded-full text-base font-medium shadow-lg shadow-warm-500/30 transition-all hover:shadow-xl hover:shadow-warm-500/40 disabled:opacity-50 cursor-pointer active:scale-95"
        >
          <Sparkles size={20} className={isGenerating ? 'animate-spin' : ''} />
          {isGenerating ? '正在生成...' : '随机生成本周菜单'}
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
        <div>
          <h2 className="text-xl font-bold text-gradient">本周菜单</h2>
          <p className="text-sm text-gray-400 mt-0.5">{currentMenu.weekLabel} · 每餐两菜一汤</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => doGenerate(false)}
            disabled={isGenerating}
            className="btn-glow flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-warm-500 to-warm-600 hover:from-warm-600 hover:to-warm-700 text-white rounded-xl text-sm font-medium shadow-sm shadow-warm-500/20 transition-all disabled:opacity-50 cursor-pointer active:scale-95"
          >
            <Sparkles size={15} className={isGenerating ? 'animate-spin' : ''} />
            重新生成未锁定
          </button>
          <button
            onClick={() => doGenerate(true)}
            disabled={isGenerating}
            className="flex items-center gap-1.5 px-4 py-2 glass border border-white/40 hover:border-warm-300/60 text-gray-600 rounded-xl text-sm transition-all disabled:opacity-50 cursor-pointer active:scale-95 hover:shadow-sm"
          >
            <RefreshCw size={15} className={isGenerating ? 'animate-spin' : ''} />
            全部重来
          </button>
          <button
            onClick={handleSave}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm transition-all cursor-pointer active:scale-95 ${
              saved
                ? 'bg-sage-500 text-white shadow-sm shadow-sage-500/20'
                : 'glass border border-sage-200/60 hover:border-sage-300 text-sage-700 hover:shadow-sm'
            }`}
          >
            <Save size={15} className={saved ? 'animate-check-pop' : ''} />
            {saved ? '已保存!' : '保存'}
          </button>
        </div>
      </div>

      {/* Week cards */}
      <div className="space-y-3">
        {currentMenu.days.map((day, dayIndex) => {
          const isToday = day.date === new Date().toISOString().split('T')[0]
          return (
            <div
              key={day.date}
              className={`glass rounded-2xl border transition-all animate-fade-in card-hover ${
                isToday
                  ? 'border-warm-300/60 shadow-md shadow-warm-200/20 ring-1 ring-warm-200/40'
                  : 'border-white/40 hover:border-warm-200/60'
              }`}
              style={{ animationDelay: `${dayIndex * 60}ms` }}
            >
              {/* Day header */}
              <div className={`px-4 py-2.5 border-b flex items-center justify-between rounded-t-2xl ${
                isToday
                  ? 'bg-gradient-to-r from-warm-100/60 to-warm-50/40 border-warm-200/30'
                  : 'bg-white/20 border-white/30'
              }`}>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-bold ${isToday ? 'text-warm-600' : 'text-gray-700'}`}>
                    {day.dayOfWeek}
                  </span>
                  <span className="text-xs text-gray-400">{day.date.slice(5)}</span>
                  {isToday && (
                    <span className="text-xs bg-gradient-to-r from-warm-500 to-warm-400 text-white px-2 py-0.5 rounded-full font-medium shadow-sm shadow-warm-500/20 animate-pulse-soft">
                      今天
                    </span>
                  )}
                  {day.note && noteEditing !== dayIndex && (
                    <span className="text-xs text-warm-500 truncate max-w-[200px] bg-warm-50/60 px-2 py-0.5 rounded-full">
                      📝 {day.note}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => {
                    if (noteEditing === dayIndex) {
                      setDayNote(dayIndex, noteText)
                      setNoteEditing(null)
                    } else {
                      setNoteText(day.note)
                      setNoteEditing(dayIndex)
                    }
                  }}
                  className="p-1.5 hover:bg-white/60 rounded-lg transition-all cursor-pointer active:scale-90"
                  title="添加备注"
                >
                  <MessageSquare size={14} className={day.note ? 'text-warm-500' : 'text-gray-300'} />
                </button>
              </div>

              {noteEditing === dayIndex && (
                <div className="px-4 py-2 bg-warm-50/30 border-b border-warm-100/30 animate-fade-in">
                  <input
                    type="text"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="如：不在家、想吃火锅..."
                    className="w-full text-xs px-3 py-2 glass border border-warm-200/50 rounded-lg focus:outline-none focus:border-warm-400 focus:ring-2 focus:ring-warm-200/30"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') { setDayNote(dayIndex, noteText); setNoteEditing(null) }
                    }}
                    autoFocus
                  />
                </div>
              )}

              {/* Meals grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/30">
                {/* 早餐 */}
                <div className="p-3">
                  <div className="flex items-center gap-1.5 mb-2">
                    <span className="text-sm">🌅</span>
                    <span className="text-xs font-semibold text-gray-500">早餐</span>
                  </div>
                  <SlotRow
                    name={getName(day.breakfast.recipeId)}
                    locked={day.breakfast.locked}
                    hasRecipe={!!day.breakfast.recipeId}
                    onToggleLock={() => toggleBreakfastLock(dayIndex)}
                    onReplace={() => openPicker('breakfast', '选择早餐', (id) => replaceBreakfast(dayIndex, id))}
                    onClickName={() => {
                      const r = recipes.find(x => x.id === day.breakfast.recipeId)
                      if (r) setDetailRecipe(r)
                    }}
                  />
                </div>

                {/* 午餐 */}
                <MealSection
                  emoji="☀️"
                  label="午餐"
                  meal={day.lunch}
                  getName={getName}
                  recipes={recipes}
                  onShowDetail={setDetailRecipe}
                  dayIndex={dayIndex}
                  mealKey="lunch"
                  openPicker={openPicker}
                  replaceDinnerSlot={replaceDinnerSlot}
                  toggleDinnerSlotLock={toggleDinnerSlotLock}
                />

                {/* 晚餐 */}
                <MealSection
                  emoji="🌙"
                  label="晚餐"
                  meal={day.dinner}
                  getName={getName}
                  recipes={recipes}
                  onShowDetail={setDetailRecipe}
                  dayIndex={dayIndex}
                  mealKey="dinner"
                  openPicker={openPicker}
                  replaceDinnerSlot={replaceDinnerSlot}
                  toggleDinnerSlotLock={toggleDinnerSlotLock}
                />
              </div>
            </div>
          )
        })}
      </div>

      <RecipePickerModal
        isOpen={pickerOpen}
        onClose={() => setPickerOpen(false)}
        slotType={pickerConfig.slotType}
        title={pickerConfig.title}
        onSelect={pickerConfig.onSelect}
      />

      <RecipeDetailModal
        recipe={detailRecipe}
        onClose={() => setDetailRecipe(null)}
      />
    </div>
  )
}

// 午/晚餐区块
function MealSection({
  emoji, label, meal, getName, recipes, onShowDetail, dayIndex, mealKey, openPicker, replaceDinnerSlot, toggleDinnerSlotLock,
}: {
  emoji: string
  label: string
  meal: DinnerMeal
  getName: (id: string | null) => string
  recipes: Recipe[]
  onShowDetail: (recipe: Recipe) => void
  dayIndex: number
  mealKey: 'lunch' | 'dinner'
  openPicker: (slotType: SlotType, title: string, onSelect: (id: string) => void) => void
  replaceDinnerSlot: (dayIndex: number, meal: 'lunch' | 'dinner', slot: 'dish1' | 'dish2' | 'soup', recipeId: string) => void
  toggleDinnerSlotLock: (dayIndex: number, meal: 'lunch' | 'dinner', slot: 'dish1' | 'dish2' | 'soup') => void
}) {
  const showDetail = (id: string | null) => {
    const r = recipes.find(x => x.id === id)
    if (r) onShowDetail(r)
  }

  if (meal.isHotpot) {
    return (
      <div className="p-3">
        <div className="flex items-center gap-1.5 mb-2">
          <span className="text-sm">{emoji}</span>
          <span className="text-xs font-semibold text-gray-500">{label}</span>
          <Flame size={12} className="text-red-400 animate-pulse-soft" />
        </div>
        <div className="bg-gradient-to-r from-red-50/60 to-orange-50/40 rounded-xl p-2 border border-red-100/40">
          <SlotRow
            name={getName(meal.dish1.recipeId)}
            locked={meal.dish1.locked}
            hasRecipe={!!meal.dish1.recipeId}
            isHotpot
            onToggleLock={() => toggleDinnerSlotLock(dayIndex, mealKey, 'dish1')}
            onReplace={() => openPicker('hotpot', `选择${label}火锅`, (id) => replaceDinnerSlot(dayIndex, mealKey, 'dish1', id))}
            onClickName={() => showDetail(meal.dish1.recipeId)}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="p-3">
      <div className="flex items-center gap-1.5 mb-2">
        <span className="text-sm">{emoji}</span>
        <span className="text-xs font-semibold text-gray-500">{label}</span>
        <span className="text-xs text-gray-300/80">一荤一素一汤</span>
      </div>
      <div className="space-y-1">
        <SlotRow
          name={getName(meal.dish1.recipeId)}
          locked={meal.dish1.locked}
          hasRecipe={!!meal.dish1.recipeId}
          prefix="荤"
          isMeat
          onToggleLock={() => toggleDinnerSlotLock(dayIndex, mealKey, 'dish1')}
          onReplace={() => openPicker('meat', `选择${label}荤菜`, (id) => replaceDinnerSlot(dayIndex, mealKey, 'dish1', id))}
          onClickName={() => showDetail(meal.dish1.recipeId)}
        />
        <SlotRow
          name={getName(meal.dish2.recipeId)}
          locked={meal.dish2.locked}
          hasRecipe={!!meal.dish2.recipeId}
          prefix="素"
          isVeg
          onToggleLock={() => toggleDinnerSlotLock(dayIndex, mealKey, 'dish2')}
          onReplace={() => openPicker('veg', `选择${label}素菜`, (id) => replaceDinnerSlot(dayIndex, mealKey, 'dish2', id))}
          onClickName={() => showDetail(meal.dish2.recipeId)}
        />
        <SlotRow
          name={getName(meal.soup.recipeId)}
          locked={meal.soup.locked}
          hasRecipe={!!meal.soup.recipeId}
          prefix="汤"
          isSoup
          onToggleLock={() => toggleDinnerSlotLock(dayIndex, mealKey, 'soup')}
          onReplace={() => openPicker('soup', `选择${label}汤品`, (id) => replaceDinnerSlot(dayIndex, mealKey, 'soup', id))}
          onClickName={() => showDetail(meal.soup.recipeId)}
        />
      </div>
    </div>
  )
}

// 单个槽位行
function SlotRow({
  name, locked, hasRecipe, prefix, isMeat, isVeg, isSoup, isHotpot, onToggleLock, onReplace, onClickName,
}: {
  name: string
  locked: boolean
  hasRecipe: boolean
  prefix?: string
  isMeat?: boolean
  isVeg?: boolean
  isSoup?: boolean
  isHotpot?: boolean
  onToggleLock: () => void
  onReplace: () => void
  onClickName?: () => void
}) {
  return (
    <div className={`group flex items-center gap-1.5 px-2.5 py-2 rounded-xl transition-all duration-200 ${
      locked
        ? 'bg-sage-50/60 border border-sage-200/30'
        : 'hover:bg-white/50 border border-transparent'
    }`}>
      {prefix && (
        <span className={`text-xs font-bold shrink-0 w-6 h-6 rounded-md flex items-center justify-center ${
          isMeat ? 'bg-orange-100/80 text-orange-500' : isVeg ? 'bg-green-100/80 text-green-600' : isSoup ? 'bg-blue-100/80 text-blue-500' : 'bg-gray-100 text-gray-300'
        }`}>
          {prefix}
        </span>
      )}
      {isHotpot && <Flame size={14} className="text-red-400 shrink-0 animate-pulse-soft" />}
      <span
        className={`text-sm flex-1 min-w-0 truncate transition-all duration-200 ${
          hasRecipe
            ? isHotpot ? 'text-red-600 font-semibold' : 'text-gray-700 font-medium'
            : 'text-gray-300 italic'
        } ${hasRecipe ? 'cursor-pointer hover:text-warm-600 active:text-warm-700' : ''}`}
        onClick={hasRecipe ? onClickName : undefined}
      >
        {name}
      </span>
      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-all duration-200 shrink-0">
        <button
          onClick={onToggleLock}
          className="p-1 hover:bg-white/80 rounded-lg cursor-pointer transition-all active:scale-90"
          title={locked ? '解锁' : '锁定'}
        >
          {locked ? <Lock size={12} className="text-sage-500" /> : <Unlock size={12} className="text-gray-300" />}
        </button>
        <button
          onClick={onReplace}
          className="p-1 hover:bg-white/80 rounded-lg cursor-pointer transition-all active:scale-90"
          title="替换"
        >
          <ArrowRightLeft size={12} className="text-gray-400" />
        </button>
      </div>
    </div>
  )
}
