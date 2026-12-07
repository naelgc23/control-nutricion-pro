import { getLocalDateKey } from './date.js'

function parseDateKey(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function getWeekDays(dateKey) {
  const firstDay = parseDateKey(dateKey)
  firstDay.setDate(firstDay.getDate() - ((firstDay.getDay() + 6) % 7))

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(firstDay)
    date.setDate(firstDay.getDate() + index)
    return date
  })
}

export function getCalendarDays(monthKey) {
  const [year, month] = monthKey.split('-').map(Number)
  const firstDay = new Date(year, month - 1, 1)
  const firstWeekday = (firstDay.getDay() + 6) % 7
  const daysInMonth = new Date(year, month, 0).getDate()

  return [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1)
  ]
}

export function shiftCalendarMonth(monthKey, offset) {
  const [year, month] = monthKey.split('-').map(Number)
  return getLocalDateKey(new Date(year, month - 1 + offset, 1)).slice(0, 7)
}
