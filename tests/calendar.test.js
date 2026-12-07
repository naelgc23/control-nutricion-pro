import test from 'node:test'
import assert from 'node:assert/strict'
import { getCalendarDays, getWeekDays, shiftCalendarMonth } from '../src/utils/calendar.js'
import { getLocalDateKey } from '../src/utils/date.js'

test('builds a Monday-to-Sunday week for a date in the middle of the week', () => {
  assert.deepEqual(
    getWeekDays('2026-12-07').map(getLocalDateKey),
    [
      '2026-12-07',
      '2026-12-08',
      '2026-12-09',
      '2026-12-10',
      '2026-12-11',
      '2026-12-12',
      '2026-12-13'
    ]
  )
})

test('builds the calendar grid with Monday-first padding and leap-year days', () => {
  const days = getCalendarDays('2024-02')

  assert.deepEqual(days.slice(0, 3), [null, null, null])
  assert.equal(days.length, 32)
  assert.deepEqual(days.slice(-3), [27, 28, 29])
})

test('shifts months across year boundaries', () => {
  assert.equal(shiftCalendarMonth('2026-12', 1), '2027-01')
  assert.equal(shiftCalendarMonth('2027-01', -1), '2026-12')
})
