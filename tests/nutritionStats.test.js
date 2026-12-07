import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateNutritionStats } from '../src/utils/nutritionStats.js'

const totalsByDate = {
  '2026-11-30': { kcal: 1800, protein: 180, fats: 60, carbs: 150, fiber: 25 },
  '2026-12-01': { kcal: 2000, protein: 200, fats: 70, carbs: 160, fiber: 30 },
  '2026-12-02': { kcal: 2200, protein: 220, fats: 80, carbs: 170, fiber: 35 },
  '2026-12-07': { kcal: 1500, protein: 150, fats: 50, carbs: 120, fiber: 20 }
}

const dailyRecords = {
  '2026-12-01': { creatineTaken: true, burnedCalories: 300 },
  '2026-12-02': { creatineTaken: false, burnedCalories: 'not a number' },
  '2026-12-03': { creatineTaken: true, burnedCalories: null },
  '2026-12-07': { creatineTaken: true, burnedCalories: 500 }
}

test('calculates monthly averages from logged nutrition days before today', () => {
  assert.deepEqual(
    calculateNutritionStats({
      totalsByDate,
      dailyRecords,
      monthKey: '2026-12',
      today: '2026-12-07'
    }),
    {
      loggedDays: 2,
      averageKcal: 2100,
      averageProtein: 210,
      averageFats: 75,
      averageCarbs: 165,
      averageFiber: 33,
      creatineDays: 2,
      averageBurned: 300
    }
  )
})

test('calculates selected interval averages and ignores invalid burned calorie values', () => {
  assert.deepEqual(
    calculateNutritionStats({
      totalsByDate,
      dailyRecords,
      startDate: '2026-12-01',
      endDate: '2026-12-02'
    }),
    {
      loggedDays: 2,
      averageKcal: 2100,
      averageProtein: 210,
      averageFats: 75,
      averageCarbs: 165,
      averageFiber: 33,
      creatineDays: 1,
      averageBurned: 300
    }
  )
})

test('returns zero averages for an empty interval without inventing burned calories', () => {
  assert.deepEqual(
    calculateNutritionStats({
      totalsByDate,
      dailyRecords: {},
      startDate: '2026-12-04',
      endDate: '2026-12-05'
    }),
    {
      loggedDays: 0,
      averageKcal: 0,
      averageProtein: 0,
      averageFats: 0,
      averageCarbs: 0,
      averageFiber: 0,
      creatineDays: 0,
      averageBurned: null
    }
  )
})
