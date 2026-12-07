export const MEAL_REMINDER_OPTIONS = [
  { key: 'breakfast', label: 'Desayuno', time: '08:00', weekdayDays: 0 },
  { key: 'lunch', label: 'Comida', time: '14:00', weekdayDays: 10 },
  { key: 'dinner', label: 'Cena', time: '21:00', weekdayDays: 20 }
]

export const DEFAULT_MEAL_REMINDER_SETTINGS = Object.fromEntries(
  MEAL_REMINDER_OPTIONS.map(({ key, time }) => [
    key,
    { enabled: false, time, days: [0, 1, 2, 3, 4, 5, 6] }
  ])
)

export const MEAL_REMINDER_STORAGE_KEY = 'nutrack_meal_reminders_v1'
export const MEAL_REMINDER_NOTIFICATION_ID_BASE = 73000

const WEEKDAY_LABELS = ['D', 'L', 'M', 'X', 'J', 'V', 'S']

export function getWeekdayLabels() {
  return WEEKDAY_LABELS
}

export function getMealReminderNotifications(settings) {
  return MEAL_REMINDER_OPTIONS.flatMap(({ key, label, weekdayDays }) => {
    const reminder = settings[key]
    if (!reminder.enabled) return []

    const [hour, minute] = reminder.time.split(':').map(Number)
    const mealName = label.toLocaleLowerCase('es-ES')
    const article = key === 'breakfast' ? 'el' : 'la'
    return reminder.days.map(day => ({
      id: MEAL_REMINDER_NOTIFICATION_ID_BASE + weekdayDays + day,
      title: `Recordatorio: ${label}`,
      body: `Recuerda registrar ${article} ${mealName} en Nutrack.`,
      schedule: {
        on: {
          weekday: day + 1,
          hour,
          minute
        }
      },
      extra: { destination: 'registro' }
    }))
  })
}
