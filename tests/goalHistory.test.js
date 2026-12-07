import test from 'node:test'
import assert from 'node:assert/strict'
import {
  FIRST_GOAL_DATE,
  getGoalsForDate,
  recordGoalChange
} from '../src/utils/goalHistory.js'
import { getLocalDateKey } from '../src/utils/date.js'

test('formats a date using local calendar fields', () => {
  assert.equal(getLocalDateKey(new Date(2026, 10, 9)), '2026-11-09')
})

test('does not derive local date keys from UTC conversion', () => {
  const date = new Date(2026, 11, 31, 23, 45)
  const expected = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
  ].join('-')

  assert.equal(getLocalDateKey(date), expected)
})

test('uses the latest goal entry effective on or before the selected date', () => {
  const initial = { fiber: 30 }
  const history = [
    { effectiveDate: '2026-11-01', goals: { fiber: 30 } },
    { effectiveDate: '2026-11-10', goals: { fiber: 35 } },
    { effectiveDate: '2026-11-20', goals: { fiber: 40 } }
  ]

  assert.deepEqual(getGoalsForDate(history, '2026-11-09', initial), initial)
  assert.deepEqual(getGoalsForDate(history, '2026-11-10', initial), { fiber: 35 })
  assert.deepEqual(getGoalsForDate(history, '2026-11-29', initial), { fiber: 40 })
})

test('falls back to current goals when history has no applicable entries', () => {
  const currentGoals = { fiber: 35 }

  assert.equal(getGoalsForDate(undefined, '2026-11-10', currentGoals), currentGoals)
  assert.equal(
    getGoalsForDate([{ effectiveDate: '2026-11-11', goals: { fiber: 40 } }], '2026-11-10', currentGoals),
    currentGoals
  )
})

test('replaces a goal change made on the same effective date', () => {
  const history = [
    { effectiveDate: FIRST_GOAL_DATE, goals: { fiber: 30 } },
    { effectiveDate: '2026-11-10', goals: { fiber: 35 } }
  ]

  assert.deepEqual(
    recordGoalChange(history, { fiber: 35 }, { fiber: 40 }, '2026-11-10'),
    [
      { effectiveDate: FIRST_GOAL_DATE, goals: { fiber: 30 } },
      { effectiveDate: '2026-11-10', goals: { fiber: 40 } }
    ]
  )
})

test('seeds history with the previous goals when recording its first change', () => {
  assert.deepEqual(
    recordGoalChange([], { fiber: 30 }, { fiber: 35 }, '2026-11-10'),
    [
      { effectiveDate: FIRST_GOAL_DATE, goals: { fiber: 30 } },
      { effectiveDate: '2026-11-10', goals: { fiber: 35 } }
    ]
  )
})
