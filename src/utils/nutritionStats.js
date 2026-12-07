import { EMPTY_NUTRITION } from './nutrition.js'

export function calculateNutritionStats({
  totalsByDate,
  dailyRecords,
  monthKey,
  today,
  startDate,
  endDate
}) {
  const isIncludedDate = monthKey
    ? date => date.startsWith(monthKey) && date < today
    : date => date >= startDate && date <= endDate
  const dates = Object.keys(totalsByDate).filter(isIncludedDate)
  const records = Object.entries(dailyRecords || {}).filter(([date]) => isIncludedDate(date))
  const burnedCalories = records
    .map(([, record]) => record?.burnedCalories)
    .filter(value => (
      value !== '' && value !== null && value !== undefined && Number.isFinite(Number(value))
    ))
    .map(Number)
  const totals = dates.reduce((sum, date) => {
    Object.keys(EMPTY_NUTRITION).forEach(key => {
      sum[key] += totalsByDate[date][key]
    })
    return sum
  }, { ...EMPTY_NUTRITION })
  const days = dates.length || 1

  return {
    loggedDays: dates.length,
    averageKcal: Math.round(totals.kcal / days),
    averageProtein: Math.round(totals.protein / days),
    averageFats: Math.round(totals.fats / days),
    averageCarbs: Math.round(totals.carbs / days),
    averageFiber: Math.round(totals.fiber / days),
    creatineDays: records.filter(([, record]) => record?.creatineTaken).length,
    averageBurned: burnedCalories.length
      ? Math.round(burnedCalories.reduce((sum, value) => sum + value, 0) / burnedCalories.length)
      : null
  }
}
