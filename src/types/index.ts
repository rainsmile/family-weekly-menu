// 餐次类型
export type MealTime = '早餐' | '午餐' | '晚餐'

// 菜谱分类
export type MealCategory = '早餐' | '午餐' | '晚餐' | '通用'

// 菜系/类型
export type DishType = '家常菜' | '面食' | '汤类' | '快手菜' | '凉菜' | '主食' | '粥类' | '蛋奶类' | '炒菜' | '炖菜' | '蒸菜' | '小吃' | '火锅'

// 口味标签
export type FlavorTag = '清淡' | '香辣' | '微辣' | '咸鲜' | '酸甜' | '甜味' | '鲜香' | '麻辣'

// 难度
export type Difficulty = '简单' | '普通' | '稍复杂'

// 食材分类
export type IngredientCategory = '蔬菜类' | '肉类' | '蛋奶类' | '主食类' | '调味类' | '水产类' | '豆制品' | '干货类' | '水果类' | '火锅类'

// 菜谱
export interface Recipe {
  id: string
  name: string
  category: MealCategory
  type: DishType
  ingredients: string[]
  kidFriendly: boolean
  elderFriendly: boolean
  cookingTime: number // 分钟
  difficulty: Difficulty
  flavors: FlavorTag[]
  steps: string[]
  notes: string
  enabled: boolean
}

// 单餐槽位
export interface MealSlot {
  recipeId: string | null
  locked: boolean
}

// 午/晚餐结构：两菜一汤（或火锅替代整餐）
export interface DinnerMeal {
  dish1: MealSlot
  dish2: MealSlot
  soup: MealSlot
  isHotpot: boolean     // 是否为火锅（火锅时只用 dish1，其余忽略）
}

// 一天的三餐
export interface DayMenu {
  date: string // YYYY-MM-DD
  dayOfWeek: string
  breakfast: MealSlot
  lunch: DinnerMeal
  dinner: DinnerMeal
  note: string
}

// 一周菜单
export interface WeeklyMenu {
  id: string
  weekStart: string // YYYY-MM-DD (周一)
  weekLabel: string
  days: DayMenu[]
  createdAt: string
  isFavorite: boolean
}

// 家庭偏好设置
export interface FamilyPreferences {
  preferLight: boolean    // 偏好清淡
  hasKids: boolean        // 有儿童
  hasElderly: boolean     // 有老人
  preferQuick: boolean    // 偏好快手菜
  noSpicy: boolean        // 不吃辣
  breakfastSimple: boolean // 早餐偏简单
}

// 买菜清单项
export interface ShoppingItem {
  name: string
  category: IngredientCategory
  count: number
  recipes: string[] // 用到该食材的菜名
  purchased: boolean
}
