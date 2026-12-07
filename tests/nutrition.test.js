import test from 'node:test'
import assert from 'node:assert/strict'
import {
  calculateFoodNutrition,
  isManualConsumption,
  groupRecordsByDate,
  sumNutrition
} from '../src/utils/nutrition.js'
import { NUTRITION_INPUT_FIELDS } from '../src/constants/nutritionFields.js'

test('calculates and rounds food nutrition consistently per consumed grams', () => {
  assert.deepEqual(
    calculateFoodNutrition({
      kcal: 89,
      protein: 19.5,
      fats: 1.3,
      carbs: 1,
      fiber: 0
    }, 150),
    {
      kcal: 134,
      protein: 29.3,
      fats: 2,
      carbs: 1.5,
      fiber: 0
    }
  )
})

test('treats fiber omitted by legacy food records as zero', () => {
  assert.equal(
    calculateFoodNutrition({ kcal: 100, protein: 10, fats: 2, carbs: 5 }, 100).fiber,
    0
  )
})

test('sums numeric strings and missing legacy fiber without string concatenation', () => {
  assert.deepEqual(
    sumNutrition([
      { kcal: '100', protein: 10, fats: 2, carbs: 5 },
      { kcal: 50, protein: 5, fats: 1, carbs: 2, fiber: 3 }
    ]),
    { kcal: 150, protein: 15, fats: 3, carbs: 7, fiber: 3 }
  )
})

test('groups nutrition records by date without changing their order', () => {
  const first = { date: '2026-11-29', kcal: 100 }
  const nextDay = { date: '2026-11-30', kcal: 20 }
  const second = { date: '2026-11-29', kcal: 50 }
  const grouped = groupRecordsByDate([first, nextDay, second])

  assert.deepEqual(grouped, {
    '2026-11-29': [first, second],
    '2026-11-30': [nextDay]
  })
})

test('shares the same nutrition fields between all manual-entry screens', () => {
  assert.deepEqual(NUTRITION_INPUT_FIELDS.map(({ key }) => key), [
    'kcal',
    'protein',
    'fats',
    'carbs',
    'fiber'
  ])
})

test('identifies manually entered consumptions consistently', () => {
  assert.equal(isManualConsumption({ isManual: true }), true)
  assert.equal(isManualConsumption({ meal: 'Añadido manualmente', grams: null }), true)
  assert.equal(isManualConsumption({ meal: 'Cena', grams: 100 }), false)
})
