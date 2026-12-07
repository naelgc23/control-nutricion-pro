import { Capacitor } from '@capacitor/core'
import { getLocalDateKey } from './date.js'
import { EMPTY_NUTRITION } from './nutrition.js'

function parseDateKey(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function formatPdfDateLabel(dateKey) {
  const [year, month, day] = dateKey.split('-')
  return `${Number(day)}-${Number(month)}-${year}`
}

function formatAmount(value) {
  return new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 }).format(value)
}

export async function createAndShareNutritionPdf({
  startDate,
  endDate,
  stats,
  totalsByDate,
  dailyRecords
}) {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF({ orientation: 'landscape' })
  const summaryRows = [
    ['Días registrados', String(stats.loggedDays)],
    ['Promedio kcal consumidas', `${stats.averageKcal} kcal`],
    ['Promedio proteína', `${stats.averageProtein} g`],
    ['Promedio grasas', `${stats.averageFats} g`],
    ['Promedio hidratos', `${stats.averageCarbs} g`],
    ['Promedio fibra', `${stats.averageFiber} g`],
    ['Días con creatina', String(stats.creatineDays)],
    ['Promedio kcal quemadas', stats.averageBurned === null
      ? 'Sin datos'
      : `${stats.averageBurned} kcal`]
  ]
  const dailyRowsByMonth = new Map()
  const intervalDate = parseDateKey(startDate)
  const intervalLastDate = parseDateKey(endDate)

  while (intervalDate <= intervalLastDate) {
    const date = getLocalDateKey(intervalDate)
    const totals = totalsByDate[date] || EMPTY_NUTRITION
    const record = dailyRecords?.[date]
    const burnedCalories = record?.burnedCalories
    const monthKey = date.slice(0, 7)
    const monthRows = dailyRowsByMonth.get(monthKey) || []
    monthRows.push([
      formatPdfDateLabel(date),
      String(Math.round(totals.kcal)),
      formatAmount(totals.protein),
      formatAmount(totals.fats),
      formatAmount(totals.carbs),
      formatAmount(totals.fiber),
      record?.creatineTaken ? 'Sí' : 'No',
      burnedCalories === '' || burnedCalories == null || !Number.isFinite(Number(burnedCalories))
        ? '—'
        : String(Math.round(Number(burnedCalories)))
    ])
    dailyRowsByMonth.set(monthKey, monthRows)
    intervalDate.setDate(intervalDate.getDate() + 1)
  }

  const tableHeaders = [
    'Fecha',
    'Kcal Ingeridas',
    'Proteínas (g)',
    'Grasas (g)',
    'Hidratos (g)',
    'Fibra (g)',
    'Creatina',
    'Kcal Quemadas'
  ]
  const columnWidths = [36, 34, 32, 32, 32, 26, 34, 39]
  const tableX = 16
  const headerHeight = 5
  const rowHeight = 4.5
  const drawTable = (dailyRows, tableStartY) => {
    let tableY = tableStartY
    const tableWidth = columnWidths.reduce((sum, width) => sum + width, 0)
    pdf.setFillColor(38, 41, 48)
    pdf.rect(tableX, tableY, tableWidth, headerHeight, 'F')
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(7)
    pdf.setTextColor(255, 255, 255)
    let x = tableX
    tableHeaders.forEach((header, index) => {
      pdf.text(header, x + columnWidths[index] / 2, tableY + 3.5, { align: 'center' })
      x += columnWidths[index]
    })
    pdf.setTextColor(0, 0, 0)
    tableY += headerHeight

    dailyRows.forEach((dailyRow, rowIndex) => {
      if (rowIndex % 2 === 1) {
        pdf.setFillColor(243, 244, 246)
        pdf.rect(tableX, tableY, tableWidth, rowHeight, 'F')
      }
      pdf.setFont('helvetica', 'normal')
      pdf.setFontSize(7)
      let cellX = tableX
      dailyRow.forEach((value, columnIndex) => {
        pdf.text(value, cellX + columnWidths[columnIndex] / 2, tableY + 3.1, { align: 'center' })
        cellX += columnWidths[columnIndex]
      })
      tableY += rowHeight
    })
  }

  const monthlyRows = [...dailyRowsByMonth.values()]
  monthlyRows.forEach((dailyRows, monthIndex) => {
    if (monthIndex > 0) pdf.addPage('a4', 'landscape')

    if (monthIndex === 0) {
      pdf.setFontSize(15)
      pdf.setFont('helvetica', 'bold')
      pdf.text('Resumen nutricional', tableX, 10)
      pdf.setFontSize(9)
      pdf.setFont('helvetica', 'normal')
      pdf.text(`Intervalo: ${formatPdfDateLabel(startDate)} - ${formatPdfDateLabel(endDate)}`, tableX, 16)
      pdf.setFontSize(9)
      pdf.setFont('helvetica', 'bold')
      pdf.text('Resumen del intervalo', tableX, 24)

      summaryRows.forEach(([label, value], index) => {
        const column = index % 4
        const row = Math.floor(index / 4)
        const x = tableX + column * 66
        const y = 31 + row * 5
        pdf.setFontSize(7)
        pdf.setFont('helvetica', 'normal')
        pdf.text(label, x, y)
        const valueX = x + pdf.getTextWidth(label) + 2
        pdf.setFont('helvetica', 'bold')
        pdf.text(value, valueX, y)
      })
    }

    const monthTitleY = monthIndex === 0 ? 43 : 14
    const tableStartY = monthIndex === 0 ? 47 : 19
    pdf.setFontSize(10)
    pdf.setFont('helvetica', 'bold')
    pdf.text('Detalle diario', tableX, monthTitleY)
    drawTable(dailyRows, tableStartY)
  })

  const fileName = `resumen-nutricional-${startDate}-${endDate}-${Date.now()}.pdf`
  if (Capacitor.isNativePlatform()) {
    const [{ Directory, Filesystem }, { Share }] = await Promise.all([
      import('@capacitor/filesystem'),
      import('@capacitor/share')
    ])
    const base64Pdf = pdf.output('datauristring').split(',')[1]
    const { uri } = await Filesystem.writeFile({
      path: fileName,
      data: base64Pdf,
      directory: Directory.Cache
    })
    const fileInfo = await Filesystem.stat({
      path: fileName,
      directory: Directory.Cache
    })
    if (fileInfo.size === 0) {
      throw new Error('El archivo PDF generado está vacío.')
    }
    await Share.share({
      title: 'Resumen nutricional',
      files: [uri],
      dialogTitle: 'Guardar o compartir resumen'
    })
  } else {
    pdf.save(fileName)
  }
}
