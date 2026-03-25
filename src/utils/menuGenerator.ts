import type { Recipe, DayMenu, MealSlot, DinnerMeal, FamilyPreferences, WeeklyMenu } from '../types'

const DAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

export function getWeekStart(date: Date = new Date()): string {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  return formatDate(d)
}

export function formatDate(d: Date): string {
  return d.toISOString().split('T')[0]
}

export function getWeekLabel(weekStart: string): string {
  const d = new Date(weekStart)
  const end = new Date(d)
  end.setDate(end.getDate() + 6)
  return `${d.getMonth() + 1}月${d.getDate()}日 - ${end.getMonth() + 1}月${end.getDate()}日`
}

function filterByPreferences(recipes: Recipe[], prefs: FamilyPreferences): Recipe[] {
  return recipes.filter(r => {
    if (!r.enabled) return false
    if (prefs.noSpicy && r.flavors.some(f => f === '香辣' || f === '麻辣')) return false
    if (prefs.hasKids && !r.kidFriendly) return false
    if (prefs.hasElderly && !r.elderFriendly) return false
    return true
  })
}

// ========== 近似食材组 ==========
// 同一组内的食材视为"同类"，同一餐不应重复出现
const similarGroups: string[][] = [
  ['西芹', '芹菜'],
  ['土豆', '土豆丝'],
  ['白菜', '大白菜'],
  ['番茄', '西红柿'],
  ['青椒', '尖椒', '红椒', '辣椒'],
  ['猪肉', '瘦肉', '五花肉', '猪肉馅'],
  ['鸡腿肉', '鸡胸肉', '鸡肉', '三黄鸡'],
  ['牛肉', '牛腩'],
  ['生菜', '时令蔬菜'],
  ['豆腐', '内酯豆腐', '冻豆腐'],
  ['面条', '面粉'],
  ['葱', '小葱', '大葱'],
  ['虾', '虾仁', '大虾'],
  ['草鱼', '鲈鱼', '鲫鱼', '桂鱼', '鱼头'],
  ['排骨'],
  ['茄子'],
  ['黄瓜'],
  ['韭菜', '韭黄'],
  ['豆角', '四季豆'],
  ['木耳'],
  ['腐竹', '豆皮', '豆腐皮', '香干'],
  ['鸡蛋', '皮蛋'],
  ['白萝卜', '萝卜'],
  ['菠菜', '生菜'],
]

// 建立食材→组ID的索引
const ingredientGroupMap = new Map<string, number>()
similarGroups.forEach((group, idx) => {
  for (const name of group) {
    ingredientGroupMap.set(name, idx)
  }
})

// 将食材列表标准化为组ID集合（没有分组的食材用自身名称作为唯一标识）
function getIngredientFingerprint(ingredients: string[]): Set<string | number> {
  const fp = new Set<string | number>()
  for (const ing of ingredients) {
    const gid = ingredientGroupMap.get(ing)
    if (gid !== undefined) {
      fp.add(gid)
    } else {
      fp.add(ing)
    }
  }
  return fp
}

// 通用调味料/配料，同餐重复无所谓（姜、蒜、葱、盐等）
const trivialIngredients = new Set([
  '姜', '蒜', '葱', '小葱', '盐', '糖', '醋', '生抽', '老抽',
  '蚝油', '香油', '食用油', '料酒', '淀粉', '胡椒粉', '蒸鱼豉油',
  '辣椒油', '番茄酱', '蜂蜜', '豆瓣酱', '甜面酱', '可乐', '啤酒',
  '八角', '桂皮', '花椒', '干辣椒', '红糖', '冰糖', '白糖',
  '蘸料', '香油蘸料', '酱料', '沙拉酱', '芝麻酱', '黑胡椒',
])

// 获取菜品的"关键食材"指纹（排除通用调味料）
function getKeyIngredientFP(recipe: Recipe): Set<string | number> {
  const keyIngs = recipe.ingredients.filter(ing => !trivialIngredients.has(ing))
  return getIngredientFingerprint(keyIngs)
}

// 计算两道菜的关键食材重叠数
function mealConflictCount(a: Recipe, b: Recipe): number {
  const fpA = getKeyIngredientFP(a)
  const fpB = getKeyIngredientFP(b)
  let overlap = 0
  for (const key of fpA) {
    if (fpB.has(key)) overlap++
  }
  return overlap
}

// 检查候选菜品与同餐已选菜品是否有食材冲突
function hasMealConflict(candidate: Recipe, sameMealRecipes: Recipe[]): boolean {
  for (const existing of sameMealRecipes) {
    if (mealConflictCount(candidate, existing) > 0) return true
  }
  return false
}

// ========== 荤素判定 ==========
const meatIngredients = new Set([
  '猪肉', '瘦肉', '五花肉', '猪肉馅', '猪肘',
  '排骨', '鸡翅', '鸡腿肉', '鸡胸肉', '鸡肉', '三黄鸡',
  '牛腩', '牛肉', '羊肉', '鸭肉', '羊蝎子',
  '牛肉卷', '羊肉卷', '牛丸', '火腿', '肉松',
  '毛肚', '鸭肠', '黄喉', '牛百叶', '血肠',
  '鲈鱼', '草鱼', '鲫鱼', '桂鱼', '鱼头',
  '虾', '虾仁', '大虾', '虾滑', '扇贝',
])

export function isMeatDish(recipe: Recipe): boolean {
  return recipe.ingredients.some(ing => meatIngredients.has(ing))
}

// ========== 菜品池 ==========
function getAllDishes(recipes: Recipe[], prefs: FamilyPreferences): Recipe[] {
  return filterByPreferences(recipes, prefs).filter(r =>
    r.category !== '早餐' && r.type !== '汤类' && r.type !== '火锅'
  )
}

function getMeatDishes(recipes: Recipe[], prefs: FamilyPreferences): Recipe[] {
  return getAllDishes(recipes, prefs).filter(r => isMeatDish(r))
}

function getVegDishes(recipes: Recipe[], prefs: FamilyPreferences): Recipe[] {
  return getAllDishes(recipes, prefs).filter(r => !isMeatDish(r))
}

function getSoupCandidates(recipes: Recipe[], prefs: FamilyPreferences): Recipe[] {
  return filterByPreferences(recipes, prefs).filter(r => r.type === '汤类')
}

function getHotpotCandidates(recipes: Recipe[], prefs: FamilyPreferences): Recipe[] {
  return filterByPreferences(recipes, prefs).filter(r => r.type === '火锅')
}

function getBreakfastCandidates(recipes: Recipe[], prefs: FamilyPreferences): Recipe[] {
  let filtered = filterByPreferences(recipes, prefs)
  filtered = filtered.filter(r =>
    r.category === '早餐' ||
    (r.category === '通用' && (prefs.breakfastSimple ? r.cookingTime <= 15 : r.cookingTime <= 30) &&
     ['面食', '粥类', '小吃', '蛋奶类', '主食'].includes(r.type))
  )
  if (prefs.breakfastSimple) {
    filtered = filtered.filter(r => r.difficulty === '简单')
  }
  return filtered
}

// ========== 周级多样性打分 ==========
function weekDiversityScore(recipe: Recipe, weekSelected: Recipe[]): number {
  let score = 10
  const typeCount = weekSelected.filter(s => s.type === recipe.type).length
  score -= typeCount * 2
  for (const flavor of recipe.flavors) {
    const flavorCount = weekSelected.filter(s => s.flavors.includes(flavor)).length
    score -= flavorCount * 0.5
  }
  return score
}

// ========== 带同餐去重的选菜 ==========
// sameMealRecipes: 同一餐已选的菜品（用于排除食材冲突）
// weekSelected: 整周已选的所有菜品（用于多样性评分）
function pickForMeal(
  candidates: Recipe[],
  sameMealRecipes: Recipe[],
  weekSelected: Recipe[],
  usedIds: Set<string>,
): Recipe | null {
  if (candidates.length === 0) return null

  // 第一步：优先未使用 + 无同餐冲突的
  const unused = candidates.filter(r => !usedIds.has(r.id))
  const pool = unused.length > 0 ? unused : candidates

  const noConflict = pool.filter(r => !hasMealConflict(r, sameMealRecipes))

  // 如果有无冲突选项就从中选，否则退而求其次（从全池选冲突最少的）
  const finalPool = noConflict.length > 0 ? noConflict : pool

  const scored = finalPool.map(r => {
    let score = weekDiversityScore(r, weekSelected)
    // 同餐冲突惩罚（仅在 fallback 时起效）
    for (const existing of sameMealRecipes) {
      score -= mealConflictCount(r, existing) * 10
    }
    score += Math.random() * 2
    return { recipe: r, score }
  })

  scored.sort((a, b) => b.score - a.score)
  const topN = Math.max(1, Math.floor(scored.length / 3))
  return scored[Math.floor(Math.random() * topN)].recipe
}

function emptySlot(): MealSlot {
  return { recipeId: null, locked: false }
}

// ========== 生成一周菜单 ==========
export function generateWeeklyMenu(
  recipes: Recipe[],
  prefs: FamilyPreferences,
  existingMenu?: WeeklyMenu
): WeeklyMenu {
  const weekStart = getWeekStart()
  const weekSelected: Recipe[] = []
  const usedIds = new Set<string>()

  // 收集锁定项
  if (existingMenu) {
    for (const day of existingMenu.days) {
      if (day.breakfast.locked && day.breakfast.recipeId) {
        usedIds.add(day.breakfast.recipeId)
        const r = recipes.find(x => x.id === day.breakfast.recipeId)
        if (r) weekSelected.push(r)
      }
      for (const meal of [day.lunch, day.dinner]) {
        if (meal.isHotpot) {
          if (meal.dish1.locked && meal.dish1.recipeId) {
            usedIds.add(meal.dish1.recipeId)
            const r = recipes.find(x => x.id === meal.dish1.recipeId)
            if (r) weekSelected.push(r)
          }
        } else {
          for (const slot of [meal.dish1, meal.dish2, meal.soup]) {
            if (slot.locked && slot.recipeId) {
              usedIds.add(slot.recipeId)
              const r = recipes.find(x => x.id === slot.recipeId)
              if (r) weekSelected.push(r)
            }
          }
        }
      }
    }
  }

  const meatPool = getMeatDishes(recipes, prefs)
  const vegPool = getVegDishes(recipes, prefs)
  const soupPool = getSoupCandidates(recipes, prefs)
  const hotpotPool = getHotpotCandidates(recipes, prefs)
  const breakfastPool = getBreakfastCandidates(recipes, prefs)

  // 火锅出现位置
  let hotpotDayIndex = -1
  let hotpotMeal: 'lunch' | 'dinner' = 'dinner'
  if (hotpotPool.length > 0 && Math.random() < 0.6) {
    const weights = [1, 1, 1, 1, 2, 3, 3]
    const totalW = weights.reduce((a, b) => a + b, 0)
    let r = Math.random() * totalW
    for (let i = 0; i < 7; i++) {
      r -= weights[i]
      if (r <= 0) { hotpotDayIndex = i; break }
    }
    hotpotMeal = Math.random() < 0.7 ? 'dinner' : 'lunch'
  }

  const days: DayMenu[] = []

  for (let i = 0; i < 7; i++) {
    const date = new Date(weekStart)
    date.setDate(date.getDate() + i)
    const dateStr = formatDate(date)
    const existingDay = existingMenu?.days[i]

    // === 早餐 ===
    let breakfast: MealSlot
    if (existingDay?.breakfast.locked && existingDay.breakfast.recipeId) {
      breakfast = { ...existingDay.breakfast }
    } else {
      const picked = pickForMeal(breakfastPool, [], weekSelected, usedIds)
      if (picked) {
        usedIds.add(picked.id)
        weekSelected.push(picked)
        breakfast = { recipeId: picked.id, locked: false }
      } else {
        breakfast = emptySlot()
      }
    }

    // === 午餐 & 晚餐 ===
    const buildDinnerMeal = (mealKey: 'lunch' | 'dinner'): DinnerMeal => {
      const existing = existingDay?.[mealKey]

      // 火锅
      const shouldBeHotpot = (i === hotpotDayIndex && mealKey === hotpotMeal)
      if (shouldBeHotpot) {
        if (existing?.isHotpot && existing.dish1.locked && existing.dish1.recipeId) {
          return { ...existing }
        }
        const picked = pickForMeal(hotpotPool, [], weekSelected, usedIds)
        if (picked) {
          usedIds.add(picked.id)
          weekSelected.push(picked)
          return {
            dish1: { recipeId: picked.id, locked: false },
            dish2: emptySlot(),
            soup: emptySlot(),
            isHotpot: true,
          }
        }
      }

      // 这一餐已确定的菜品（用于同餐去重）
      const thisMealRecipes: Recipe[] = []

      // 荤菜
      let dish1: MealSlot
      if (existing?.dish1.locked && existing.dish1.recipeId) {
        dish1 = { ...existing.dish1 }
        const r = recipes.find(x => x.id === existing.dish1.recipeId)
        if (r) thisMealRecipes.push(r)
      } else {
        const picked = pickForMeal(meatPool, thisMealRecipes, weekSelected, usedIds)
        if (picked) {
          usedIds.add(picked.id)
          weekSelected.push(picked)
          thisMealRecipes.push(picked)
          dish1 = { recipeId: picked.id, locked: false }
        } else {
          dish1 = emptySlot()
        }
      }

      // 素菜（排除与荤菜食材冲突）
      let dish2: MealSlot
      if (existing?.dish2.locked && existing.dish2.recipeId) {
        dish2 = { ...existing.dish2 }
        const r = recipes.find(x => x.id === existing.dish2.recipeId)
        if (r) thisMealRecipes.push(r)
      } else {
        const picked = pickForMeal(vegPool, thisMealRecipes, weekSelected, usedIds)
        if (picked) {
          usedIds.add(picked.id)
          weekSelected.push(picked)
          thisMealRecipes.push(picked)
          dish2 = { recipeId: picked.id, locked: false }
        } else {
          dish2 = emptySlot()
        }
      }

      // 汤（排除与荤菜+素菜食材冲突）
      let soup: MealSlot
      if (existing?.soup.locked && existing.soup.recipeId) {
        soup = { ...existing.soup }
      } else {
        const picked = pickForMeal(soupPool, thisMealRecipes, weekSelected, usedIds)
        if (picked) {
          usedIds.add(picked.id)
          weekSelected.push(picked)
          soup = { recipeId: picked.id, locked: false }
        } else {
          soup = emptySlot()
        }
      }

      return { dish1, dish2, soup, isHotpot: false }
    }

    days.push({
      date: dateStr,
      dayOfWeek: DAYS[i],
      breakfast,
      lunch: buildDinnerMeal('lunch'),
      dinner: buildDinnerMeal('dinner'),
      note: existingDay?.note || '',
    })
  }

  return {
    id: Date.now().toString(),
    weekStart,
    weekLabel: getWeekLabel(weekStart),
    days,
    createdAt: new Date().toISOString(),
    isFavorite: false,
  }
}

// ========== 替换候选列表 ==========
export type SlotType = 'meat' | 'veg' | 'soup' | 'hotpot' | 'breakfast'

export function getReplacementCandidates(
  recipes: Recipe[],
  slotType: SlotType,
  prefs: FamilyPreferences,
  currentMenu: WeeklyMenu
): Recipe[] {
  const usedIds = new Set<string>()
  for (const day of currentMenu.days) {
    if (day.breakfast.recipeId) usedIds.add(day.breakfast.recipeId)
    for (const m of [day.lunch, day.dinner]) {
      if (m.dish1.recipeId) usedIds.add(m.dish1.recipeId)
      if (m.dish2.recipeId) usedIds.add(m.dish2.recipeId)
      if (m.soup.recipeId) usedIds.add(m.soup.recipeId)
    }
  }

  let pool: Recipe[]
  switch (slotType) {
    case 'breakfast':
      pool = getBreakfastCandidates(recipes, prefs)
      break
    case 'soup':
      pool = getSoupCandidates(recipes, prefs)
      break
    case 'hotpot':
      pool = getHotpotCandidates(recipes, prefs)
      break
    case 'meat':
      pool = getMeatDishes(recipes, prefs)
      break
    case 'veg':
      pool = getVegDishes(recipes, prefs)
      break
  }

  pool.sort((a, b) => {
    const aUsed = usedIds.has(a.id) ? 1 : 0
    const bUsed = usedIds.has(b.id) ? 1 : 0
    return aUsed - bUsed
  })

  return pool
}
