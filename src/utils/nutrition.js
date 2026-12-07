export const NUTRITION_KEYS = ['kcal', 'protein', 'fats', 'carbs', 'fiber']
export const EMPTY_NUTRITION = Object.freeze({
  kcal: 0,
  protein: 0,
  fats: 0,
  carbs: 0,
  fiber: 0
})

export { isManualConsumption } from './consumption.js'

export function calculateFoodNutrition(food, grams) {
  const multiplier = Number(grams) / 100

  return {
    kcal: Math.round(food.kcal * multiplier),
    protein: Math.round(food.protein * multiplier * 10) / 10,
    fats: Math.round(food.fats * multiplier * 10) / 10,
    carbs: Math.round(food.carbs * multiplier * 10) / 10,
    fiber: Math.round((food.fiber || 0) * multiplier * 10) / 10
  }
}

export function sumNutrition(consumptions) {
  return consumptions.reduce((totals, consumption) => {
    NUTRITION_KEYS.forEach((key) => {
      totals[key] += Number(consumption[key]) || 0
    })
    return totals
  }, { ...EMPTY_NUTRITION })
}

export function groupRecordsByDate(records) {
  return records.reduce((groups, record) => {
    const dateRecords = groups[record.date] || (groups[record.date] = [])
    dateRecords.push(record)
    return groups
  }, {})
}
