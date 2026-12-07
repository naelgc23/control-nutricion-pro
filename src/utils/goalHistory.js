export const FIRST_GOAL_DATE = '0001-01-01'

export { getLocalDateKey } from './date.js'

export function getGoalsForDate(history, date, currentGoals) {
  return (Array.isArray(history) ? history : [])
    .filter((entry) => entry?.effectiveDate && entry.goals && entry.effectiveDate <= date)
    .sort((a, b) => a.effectiveDate.localeCompare(b.effectiveDate))
    .at(-1)?.goals ?? currentGoals
}

export function recordGoalChange(history, currentGoals, nextGoals, effectiveDate) {
  const existingHistory = Array.isArray(history) && history.length
    ? history
    : [{ effectiveDate: FIRST_GOAL_DATE, goals: currentGoals }]

  return [
    ...existingHistory.filter((entry) => entry.effectiveDate < effectiveDate),
    { effectiveDate, goals: nextGoals }
  ]
}
