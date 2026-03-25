import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Recipe, WeeklyMenu, FamilyPreferences, ShoppingItem, DinnerMeal } from '../types'
import { defaultRecipes } from '../data/recipes'
import { generateWeeklyMenu } from '../utils/menuGenerator'
import { getIngredientCategory, getCategoryOrder } from '../utils/ingredients'

// 午/晚餐槽位路径
type DinnerSlotKey = 'dish1' | 'dish2' | 'soup'

interface AppState {
  recipes: Recipe[]
  addRecipe: (recipe: Recipe) => void
  updateRecipe: (id: string, recipe: Partial<Recipe>) => void
  deleteRecipe: (id: string) => void

  currentMenu: WeeklyMenu | null
  generateMenu: () => void
  regenerateMenu: () => void
  // 替换早餐
  replaceBreakfast: (dayIndex: number, recipeId: string) => void
  // 替换午/晚餐某个槽位
  replaceDinnerSlot: (dayIndex: number, meal: 'lunch' | 'dinner', slot: DinnerSlotKey, recipeId: string) => void
  // 锁定早餐
  toggleBreakfastLock: (dayIndex: number) => void
  // 锁定午/晚餐槽位
  toggleDinnerSlotLock: (dayIndex: number, meal: 'lunch' | 'dinner', slot: DinnerSlotKey) => void
  setDayNote: (dayIndex: number, note: string) => void

  menuHistory: WeeklyMenu[]
  saveToHistory: () => void
  loadFromHistory: (id: string) => void
  toggleFavorite: (id: string) => void
  deleteHistory: (id: string) => void

  preferences: FamilyPreferences
  updatePreferences: (prefs: Partial<FamilyPreferences>) => void

  getShoppingList: () => ShoppingItem[]
  purchasedItems: Record<string, boolean>
  togglePurchased: (itemName: string) => void
  clearPurchased: () => void
}

const defaultPreferences: FamilyPreferences = {
  preferLight: false,
  hasKids: true,
  hasElderly: false,
  preferQuick: false,
  noSpicy: false,
  breakfastSimple: true,
}

// 收集 DinnerMeal 中所有 recipeId
function collectDinnerIds(meal: DinnerMeal): string[] {
  const ids: string[] = []
  if (meal.isHotpot) {
    if (meal.dish1.recipeId) ids.push(meal.dish1.recipeId)
  } else {
    if (meal.dish1.recipeId) ids.push(meal.dish1.recipeId)
    if (meal.dish2.recipeId) ids.push(meal.dish2.recipeId)
    if (meal.soup.recipeId) ids.push(meal.soup.recipeId)
  }
  return ids
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      recipes: defaultRecipes,

      addRecipe: (recipe) => set((s) => ({ recipes: [...s.recipes, recipe] })),

      updateRecipe: (id, updates) => set((s) => ({
        recipes: s.recipes.map(r => r.id === id ? { ...r, ...updates } : r)
      })),

      deleteRecipe: (id) => set((s) => ({
        recipes: s.recipes.filter(r => r.id !== id)
      })),

      currentMenu: null,

      generateMenu: () => {
        const { recipes, preferences, currentMenu } = get()
        const menu = generateWeeklyMenu(recipes, preferences, currentMenu || undefined)
        set({ currentMenu: menu })
      },

      regenerateMenu: () => {
        const { recipes, preferences } = get()
        const menu = generateWeeklyMenu(recipes, preferences)
        set({ currentMenu: menu })
      },

      replaceBreakfast: (dayIndex, recipeId) => set((s) => {
        if (!s.currentMenu) return s
        const days = [...s.currentMenu.days]
        days[dayIndex] = {
          ...days[dayIndex],
          breakfast: { ...days[dayIndex].breakfast, recipeId },
        }
        return { currentMenu: { ...s.currentMenu, days } }
      }),

      replaceDinnerSlot: (dayIndex, meal, slot, recipeId) => set((s) => {
        if (!s.currentMenu) return s
        const days = [...s.currentMenu.days]
        const dinnerMeal = { ...days[dayIndex][meal] }
        dinnerMeal[slot] = { ...dinnerMeal[slot], recipeId }
        days[dayIndex] = { ...days[dayIndex], [meal]: dinnerMeal }
        return { currentMenu: { ...s.currentMenu, days } }
      }),

      toggleBreakfastLock: (dayIndex) => set((s) => {
        if (!s.currentMenu) return s
        const days = [...s.currentMenu.days]
        const bf = days[dayIndex].breakfast
        days[dayIndex] = {
          ...days[dayIndex],
          breakfast: { ...bf, locked: !bf.locked },
        }
        return { currentMenu: { ...s.currentMenu, days } }
      }),

      toggleDinnerSlotLock: (dayIndex, meal, slot) => set((s) => {
        if (!s.currentMenu) return s
        const days = [...s.currentMenu.days]
        const dinnerMeal = { ...days[dayIndex][meal] }
        dinnerMeal[slot] = { ...dinnerMeal[slot], locked: !dinnerMeal[slot].locked }
        days[dayIndex] = { ...days[dayIndex], [meal]: dinnerMeal }
        return { currentMenu: { ...s.currentMenu, days } }
      }),

      setDayNote: (dayIndex, note) => set((s) => {
        if (!s.currentMenu) return s
        const days = [...s.currentMenu.days]
        days[dayIndex] = { ...days[dayIndex], note }
        return { currentMenu: { ...s.currentMenu, days } }
      }),

      menuHistory: [],

      saveToHistory: () => set((s) => {
        if (!s.currentMenu) return s
        const exists = s.menuHistory.find(m => m.id === s.currentMenu!.id)
        if (exists) {
          return {
            menuHistory: s.menuHistory.map(m =>
              m.id === s.currentMenu!.id ? s.currentMenu! : m
            )
          }
        }
        return { menuHistory: [s.currentMenu, ...s.menuHistory].slice(0, 20) }
      }),

      loadFromHistory: (id) => set((s) => {
        const menu = s.menuHistory.find(m => m.id === id)
        if (menu) return { currentMenu: { ...menu, id: Date.now().toString() } }
        return s
      }),

      toggleFavorite: (id) => set((s) => ({
        menuHistory: s.menuHistory.map(m =>
          m.id === id ? { ...m, isFavorite: !m.isFavorite } : m
        )
      })),

      deleteHistory: (id) => set((s) => ({
        menuHistory: s.menuHistory.filter(m => m.id !== id)
      })),

      preferences: defaultPreferences,

      updatePreferences: (prefs) => set((s) => ({
        preferences: { ...s.preferences, ...prefs }
      })),

      getShoppingList: () => {
        const { currentMenu, recipes } = get()
        if (!currentMenu) return []

        const itemMap = new Map<string, ShoppingItem>()

        const addIngredients = (recipeId: string | null) => {
          if (!recipeId) return
          const recipe = recipes.find(r => r.id === recipeId)
          if (!recipe) return
          for (const ing of recipe.ingredients) {
            const existing = itemMap.get(ing)
            if (existing) {
              existing.count++
              if (!existing.recipes.includes(recipe.name)) {
                existing.recipes.push(recipe.name)
              }
            } else {
              itemMap.set(ing, {
                name: ing,
                category: getIngredientCategory(ing),
                count: 1,
                recipes: [recipe.name],
                purchased: false,
              })
            }
          }
        }

        for (const day of currentMenu.days) {
          addIngredients(day.breakfast.recipeId)
          for (const meal of [day.lunch, day.dinner]) {
            for (const rid of collectDinnerIds(meal)) {
              addIngredients(rid)
            }
          }
        }

        const items = Array.from(itemMap.values())
        items.sort((a, b) => getCategoryOrder(a.category) - getCategoryOrder(b.category))
        return items
      },

      purchasedItems: {},

      togglePurchased: (itemName) => set((s) => ({
        purchasedItems: {
          ...s.purchasedItems,
          [itemName]: !s.purchasedItems[itemName]
        }
      })),

      clearPurchased: () => set({ purchasedItems: {} }),
    }),
    {
      name: 'family-menu-storage',
      partialize: (state) => ({
        recipes: state.recipes,
        currentMenu: state.currentMenu,
        menuHistory: state.menuHistory,
        preferences: state.preferences,
        purchasedItems: state.purchasedItems,
      }),
    }
  )
)
