import React, { useEffect, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import {
  DEFAULT_MEAL_REMINDER_SETTINGS,
  getWeekdayLabels,
  MEAL_REMINDER_OPTIONS
} from '../utils/mealReminderSettings.js'
import {
  readMealReminderSettings,
  saveMealReminderSettings
} from '../utils/localMealReminders.js'

function normalizeSettings(savedSettings) {
  return Object.fromEntries(MEAL_REMINDER_OPTIONS.map(({ key }) => {
    const savedReminder = savedSettings?.[key]
    const defaultReminder = DEFAULT_MEAL_REMINDER_SETTINGS[key]
    const days = Array.isArray(savedReminder?.days)
      ? [...new Set(savedReminder.days.filter(day => Number.isInteger(day) && day >= 0 && day <= 6))]
      : defaultReminder.days

    return [key, {
      enabled: savedReminder?.enabled === true,
      time: typeof savedReminder?.time === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(savedReminder.time)
        ? savedReminder.time
        : defaultReminder.time,
      days
    }]
  }))
}

export default function MealReminderSettings() {
  const [settings, setSettings] = useState(DEFAULT_MEAL_REMINDER_SETTINGS)
  const [savedSettings, setSavedSettings] = useState(DEFAULT_MEAL_REMINDER_SETTINGS)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const isNative = Capacitor.isNativePlatform()
  const weekdayLabels = getWeekdayLabels()

  useEffect(() => {
    let active = true
    try {
      const localSettings = normalizeSettings(readMealReminderSettings())
      if (active) {
        setSettings(localSettings)
        setSavedSettings(localSettings)
      }
    } catch (error) {
      if (active) setError(error.message)
    } finally {
      if (active) setLoading(false)
    }

    return () => {
      active = false
    }
  }, [])

  const updateReminder = (key, update) => {
    setSettings(previous => ({
      ...previous,
      [key]: { ...previous[key], ...update }
    }))
  }

  const toggleDay = (key, day) => {
    setSettings(previous => {
      const days = previous[key].days.includes(day)
        ? previous[key].days.filter(selectedDay => selectedDay !== day)
        : [...previous[key].days, day].sort()
      return { ...previous, [key]: { ...previous[key], days } }
    })
  }

  const handleSave = async () => {
    const invalidReminder = MEAL_REMINDER_OPTIONS.find(({ key }) => (
      settings[key].enabled && settings[key].days.length === 0
    ))
    if (invalidReminder) {
      setError(`Selecciona al menos un día para el recordatorio de ${invalidReminder.label.toLocaleLowerCase('es-ES')}.`)
      setSuccess('')
      return
    }

    setSaving(true)
    setError('')
    setSuccess('')
    try {
      await saveMealReminderSettings(settings, savedSettings)
      setSavedSettings(settings)
      setSuccess('Recordatorios guardados en este dispositivo.')
    } catch (error) {
      console.error('No se pudieron actualizar los recordatorios locales.', error)
      setError(error.message || 'No se pudieron guardar los recordatorios.')
    } finally {
      setSaving(false)
    }
  }

  const hasChanges = JSON.stringify(settings) !== JSON.stringify(savedSettings)

  return (
    <section className="meal-reminders-panel">
      <header className="meal-reminders-heading">
        <p className="goals-eyebrow">AVISOS EN ESTE DISPOSITIVO</p>
        <h2>Recordatorios de comidas</h2>
        <p>Activa los avisos que quieras. No se sincronizan entre dispositivos.</p>
      </header>

      {!isNative ? (
        <p className="meal-reminders-platform-note">
          Los recordatorios se pueden programar desde la app instalada en iPhone o iPad.
        </p>
      ) : (
        <>
          {error && <p className="meal-reminder-message is-error" role="alert">{error}</p>}
          {success && <p className="meal-reminder-message is-success" role="status">{success}</p>}
          {MEAL_REMINDER_OPTIONS.map(({ key, label }) => (
            <article className="meal-reminder-card" key={key}>
              <div className="meal-reminder-top">
                <label className="meal-reminder-toggle">
                  <input
                    type="checkbox"
                    checked={settings[key].enabled}
                    onChange={event => updateReminder(key, { enabled: event.target.checked })}
                    disabled={loading || saving}
                  />
                  <span>{label}</span>
                </label>
                <label className="meal-reminder-time-label">
                  <span>Hora</span>
                  <input
                    type="time"
                    value={settings[key].time}
                    onChange={event => updateReminder(key, { time: event.target.value })}
                    disabled={loading || saving}
                    aria-label={`Hora del recordatorio de ${label.toLocaleLowerCase('es-ES')}`}
                  />
                </label>
              </div>
              <div className="meal-reminder-days" aria-label={`Días del recordatorio de ${label.toLocaleLowerCase('es-ES')}`}>
                {weekdayLabels.map((weekday, day) => (
                  <label className="meal-reminder-day" key={day}>
                    <input
                      type="checkbox"
                      checked={settings[key].days.includes(day)}
                      onChange={() => toggleDay(key, day)}
                      disabled={loading || saving}
                      aria-label={`${weekday}, ${label.toLocaleLowerCase('es-ES')}`}
                    />
                    <span>{weekday}</span>
                  </label>
                ))}
              </div>
            </article>
          ))}
          <button
            type="button"
            className="btn btn-primary meal-reminders-save"
            onClick={handleSave}
            disabled={loading || saving || !hasChanges}
          >
            {saving ? 'Guardando…' : 'Guardar recordatorios'}
          </button>
        </>
      )}
    </section>
  )
}
