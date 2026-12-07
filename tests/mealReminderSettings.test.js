import test from 'node:test'
import assert from 'node:assert/strict'
import {
  DEFAULT_MEAL_REMINDER_SETTINGS,
  getMealReminderNotifications,
  MEAL_REMINDER_NOTIFICATION_ID_BASE,
  MEAL_REMINDER_OPTIONS
} from '../src/utils/mealReminderSettings.js'

test('meal reminders start disabled with the agreed suggested times and all days selected', () => {
  assert.deepEqual(
    MEAL_REMINDER_OPTIONS.map(({ key, time }) => ({
      enabled: DEFAULT_MEAL_REMINDER_SETTINGS[key].enabled,
      time,
      days: DEFAULT_MEAL_REMINDER_SETTINGS[key].days
    })),
    [
      { enabled: false, time: '08:00', days: [0, 1, 2, 3, 4, 5, 6] },
      { enabled: false, time: '14:00', days: [0, 1, 2, 3, 4, 5, 6] },
      { enabled: false, time: '21:00', days: [0, 1, 2, 3, 4, 5, 6] }
    ]
  )
})

test('builds weekly notifications only for enabled meals and selected days', () => {
  const settings = {
    ...DEFAULT_MEAL_REMINDER_SETTINGS,
    breakfast: { enabled: true, time: '08:30', days: [1, 3] },
    dinner: { enabled: true, time: '20:45', days: [6] }
  }

  assert.deepEqual(
    getMealReminderNotifications(settings),
    [
      {
        id: MEAL_REMINDER_NOTIFICATION_ID_BASE + 1,
        title: 'Recordatorio: Desayuno',
        body: 'Recuerda registrar el desayuno en Nutrack.',
        schedule: { on: { weekday: 2, hour: 8, minute: 30 } },
        extra: { destination: 'registro' }
      },
      {
        id: MEAL_REMINDER_NOTIFICATION_ID_BASE + 3,
        title: 'Recordatorio: Desayuno',
        body: 'Recuerda registrar el desayuno en Nutrack.',
        schedule: { on: { weekday: 4, hour: 8, minute: 30 } },
        extra: { destination: 'registro' }
      },
      {
        id: MEAL_REMINDER_NOTIFICATION_ID_BASE + 26,
        title: 'Recordatorio: Cena',
        body: 'Recuerda registrar la cena en Nutrack.',
        schedule: { on: { weekday: 7, hour: 20, minute: 45 } },
        extra: { destination: 'registro' }
      }
    ]
  )
})

test('notification IDs are unique across all meals and weekdays', () => {
  const allRemindersEnabled = Object.fromEntries(
    MEAL_REMINDER_OPTIONS.map(({ key, time }) => [
      key,
      { enabled: true, time, days: [0, 1, 2, 3, 4, 5, 6] }
    ])
  )
  const notifications = getMealReminderNotifications(allRemindersEnabled)
  const ids = notifications.map(({ id }) => id)

  assert.equal(notifications.length, 21)
  assert.equal(new Set(ids).size, ids.length)
})

test('does not schedule any notifications when all reminders are disabled', () => {
  assert.deepEqual(getMealReminderNotifications(DEFAULT_MEAL_REMINDER_SETTINGS), [])
})
