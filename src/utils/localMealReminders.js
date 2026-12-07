import { Capacitor } from '@capacitor/core'
import {
  getMealReminderNotifications,
  MEAL_REMINDER_NOTIFICATION_ID_BASE,
  MEAL_REMINDER_STORAGE_KEY
} from './mealReminderSettings.js'

export function readMealReminderSettings() {
  try {
    const savedSettings = window.localStorage.getItem(MEAL_REMINDER_STORAGE_KEY)
    return savedSettings ? JSON.parse(savedSettings) : null
  } catch (error) {
    console.error('No se pudieron leer los recordatorios guardados en este dispositivo.', error)
    throw new Error('No se pudieron cargar los recordatorios de este dispositivo.')
  }
}

export async function saveMealReminderSettings(settings, previousSettings) {
  if (!Capacitor.isNativePlatform()) {
    throw new Error('Los recordatorios solo se pueden programar desde la app instalada.')
  }

  const { LocalNotifications } = await import('@capacitor/local-notifications')
  const notifications = getMealReminderNotifications(settings)
  const hadEnabledReminders = Object.values(previousSettings).some(reminder => reminder.enabled)

  if (notifications.length > 0) {
    const { display } = await LocalNotifications.checkPermissions()
    if (display !== 'granted') {
      if (hadEnabledReminders) {
        throw new Error('El permiso de notificaciones está desactivado. Actívalo en los ajustes del dispositivo.')
      }

      const permission = await LocalNotifications.requestPermissions()
      if (permission.display !== 'granted') {
        throw new Error('No se concedió permiso para enviar notificaciones.')
      }
    }
  }

  const previousNotifications = getMealReminderNotifications(previousSettings)
  const previousIds = new Set(previousNotifications.map(({ id }) => id))
  try {
    if (notifications.length) {
      await LocalNotifications.schedule({ notifications })
    }

    const desiredIds = new Set(notifications.map(({ id }) => id))
    const { notifications: pendingNotifications } = await LocalNotifications.getPending()
    const obsoleteNotifications = pendingNotifications.filter(({ id }) => (
      id >= MEAL_REMINDER_NOTIFICATION_ID_BASE &&
      id < MEAL_REMINDER_NOTIFICATION_ID_BASE + 30 &&
      !desiredIds.has(id)
    ))
    if (obsoleteNotifications.length) {
      await LocalNotifications.cancel({
        notifications: obsoleteNotifications.map(({ id }) => ({ id }))
      })
    }

    window.localStorage.setItem(MEAL_REMINDER_STORAGE_KEY, JSON.stringify(settings))
  } catch (error) {
    try {
      if (previousNotifications.length) {
        await LocalNotifications.schedule({ notifications: previousNotifications })
      }
      const { notifications: pendingNotifications } = await LocalNotifications.getPending()
      const notificationsToCancel = pendingNotifications.filter(({ id }) => (
        id >= MEAL_REMINDER_NOTIFICATION_ID_BASE &&
        id < MEAL_REMINDER_NOTIFICATION_ID_BASE + 30 &&
        !previousIds.has(id)
      ))
      if (notificationsToCancel.length) {
        await LocalNotifications.cancel({
          notifications: notificationsToCancel.map(({ id }) => ({ id }))
        })
      }
    } catch (rollbackError) {
      console.error('No se pudieron restaurar los recordatorios anteriores del dispositivo.', rollbackError)
    }
    console.error('No se pudieron guardar los recordatorios en este dispositivo.', error)
    throw new Error('No se pudieron guardar los ajustes de los recordatorios.')
  }
}
