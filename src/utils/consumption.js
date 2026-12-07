export function isManualConsumption(consumption) {
  return consumption.isManual === true || (
    consumption.meal === 'Añadido manualmente' && consumption.grams == null
  )
}
