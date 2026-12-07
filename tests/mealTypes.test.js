import test from 'node:test'
import assert from 'node:assert/strict'
import { MEAL_TYPES } from '../src/constants/mealTypes.js'

test('keeps the canonical meal order used by registration and daily summaries', () => {
  assert.deepEqual(MEAL_TYPES, [
    'Desayuno',
    'Media mañana',
    'Comida',
    'Merienda',
    'Cena',
    'Snack',
    'Plato libre'
  ])
})
