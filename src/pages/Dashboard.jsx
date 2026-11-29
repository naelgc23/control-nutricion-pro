import React, { useMemo, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  X
} from 'lucide-react';
import { MEAL_TYPES } from '../constants/mealTypes';
import { getGoalsForDate } from '../utils/goalHistory';
import '../styles/Dashboard.css';

const MACROS = [
  { key: 'protein', label: 'Proteínas', color: '#ff375f', rgb: '255, 55, 95', progressColor: '#5CCBFF' },
  { key: 'fats', label: 'Grasas', color: '#ffd60a', rgb: '255, 214, 10', progressColor: '#FFE600' },
  { key: 'carbs', label: 'Carbohidratos', color: '#64d2ff', rgb: '100, 210, 255', progressColor: '#F472B6' },
  { key: 'fiber', label: 'Fibra', color: '#30d158', rgb: '48, 209, 88', progressColor: '#00E65B' }
];

const EXTRA_FIELDS = [
  { key: 'kcal', label: 'Kcal', step: '1' },
  { key: 'protein', label: 'Proteína (g)', step: '0.1' },
  { key: 'fats', label: 'Grasas (g)', step: '0.1' },
  { key: 'carbs', label: 'Hidratos (g)', step: '0.1' },
  { key: 'fiber', label: 'Fibra (g)', step: '0.1' }
];

const EMPTY_TOTALS = { kcal: 0, protein: 0, fats: 0, carbs: 0, fiber: 0 };
const WEEKDAY_LABELS = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];

function toDateKey(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
  ].join('-');
}

function parseDateKey(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function formatMonthYear(date) {
  const month = date.toLocaleDateString('es-ES', { month: 'long' });
  return `${month.charAt(0).toUpperCase()}${month.slice(1)} ${date.getFullYear()}`;
}

function formatDateLabel(dateKey) {
  return parseDateKey(dateKey).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

function formatPdfDateLabel(dateKey) {
  const [year, month, day] = dateKey.split('-');
  return `${Number(day)}-${Number(month)}-${year}`;
}

function formatAmount(value) {
  return new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 }).format(value);
}

function remainingText(current, target, unit) {
  const difference = target - current;
  if (difference > 0) return `-${formatAmount(difference)} ${unit} restantes`;
  if (difference < 0) return `+${formatAmount(Math.abs(difference))} ${unit} sobre el objetivo`;
  return 'Objetivo alcanzado';
}

function isExtra(consumption) {
  return consumption.isManual === true || (
    consumption.meal === 'Añadido manualmente' && consumption.grams == null
  );
}

function MacroRings({ totals, goals, className = '' }) {
  const radius = 16;
  const circumference = 2 * Math.PI * radius;
  const segmentLength = circumference * (50 / 360);
  const calorieGoal = Number(goals.calories) || 0;
  const calorieTotal = Math.round(totals.kcal);
  const caloriePercentage = calorieGoal > 0 ? (totals.kcal / calorieGoal) * 100 : 0;
  const calorieProgress = Math.min(Math.max(caloriePercentage / 100, 0), 1);
  const ringSegments = [
    { key: 'calories', progressColor: '#9B3DFF', progress: calorieProgress },
    ...MACROS.map(macro => {
      const goal = Number(goals[macro.key]) || 0;
      const progress = goal > 0
        ? Math.min(Math.max((totals[macro.key] || 0) / goal, 0), 1)
        : 0;

      return { key: macro.key, progressColor: macro.progressColor, progress };
    })
  ];

  return (
    <svg className={`macro-rings ${className}`} viewBox="0 0 40 40" aria-hidden="true">
      {ringSegments.map((segment, index) => {
        const segmentStart = index * 72 - 25;
        const dashOffset = -circumference * ((segmentStart + 360) % 360) / 360;

        return (
          <g key={segment.key}>
            <circle
              className="ring-track"
              cx="20"
              cy="20"
              r={radius}
              strokeDasharray={`${segmentLength} ${circumference - segmentLength}`}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 20 20)"
            />
            <circle
              className="ring-progress"
              cx="20"
              cy="20"
              r={radius}
              stroke={segment.progressColor}
              strokeDasharray={`${segmentLength * segment.progress} ${circumference - segmentLength * segment.progress}`}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 20 20)"
            />
          </g>
        );
      })}
      <text
        className="calorie-ring-label"
        x="20"
        y="20"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={calorieTotal >= 10000 ? 6 : calorieTotal >= 1000 ? 7.5 : 9}
      >
        {calorieTotal}
      </text>
    </svg>
  );
}

function Dashboard({
  consumptions,
  setConsumptions,
  goals,
  goalHistory = [],
  dailyRecords,
  setDailyRecords,
  navigateToTab
}) {
  const today = toDateKey(new Date());
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = toDateKey(yesterdayDate);
  const [selectedDate, setSelectedDate] = useState(today);
  const [averageStartDate, setAverageStartDate] = useState('');
  const [averageEndDate, setAverageEndDate] = useState('');
  const [customAverageRange, setCustomAverageRange] = useState(false);
  const [pdfError, setPdfError] = useState('');
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(today.slice(0, 7));
  const [mealsExpanded, setMealsExpanded] = useState(false);
  const [extraFormOpen, setExtraFormOpen] = useState(false);
  const [weekSlide, setWeekSlide] = useState('');
  const [weekSlideKey, setWeekSlideKey] = useState(0);
  const weekSwipeStartX = useRef(null);
  const [extraMacros, setExtraMacros] = useState({
    kcal: '',
    protein: '',
    fats: '',
    carbs: '',
    fiber: ''
  });

  const totalsByDate = useMemo(() => {
    return consumptions.reduce((totals, consumption) => {
      const dateTotals = totals[consumption.date] || { ...EMPTY_TOTALS };
      dateTotals.kcal += Number(consumption.kcal) || 0;
      dateTotals.protein += Number(consumption.protein) || 0;
      dateTotals.fats += Number(consumption.fats) || 0;
      dateTotals.carbs += Number(consumption.carbs) || 0;
      dateTotals.fiber += Number(consumption.fiber) || 0;
      totals[consumption.date] = dateTotals;
      return totals;
    }, {});
  }, [consumptions]);

  const selectedTotals = totalsByDate[selectedDate] || EMPTY_TOTALS;
  const selectedGoals = getGoalsForDate(goalHistory, selectedDate, goals);
  const selectedMeals = consumptions.filter(consumption => consumption.date === selectedDate);
  const extraConsumptions = selectedMeals.filter(isExtra);
  const mealTotals = selectedMeals.filter(consumption => !isExtra(consumption)).reduce((totals, consumption) => {
    const customDishName = consumption.meal === 'Plato libre'
      ? consumption.foodName?.trim()
      : '';
    const mealName = customDishName || consumption.meal;
    const mealKey = customDishName ? `dish:${customDishName}` : `type:${consumption.meal}`;
    const mealTotalsForType = totals[mealKey] || { mealName, ...EMPTY_TOTALS };
    Object.keys(EMPTY_TOTALS).forEach(key => {
      mealTotalsForType[key] += Number(consumption[key]) || 0;
    });
    totals[mealKey] = mealTotalsForType;
    return totals;
  }, {});
  const mealRows = [
    ...Object.entries(mealTotals).map(([mealKey, { mealName, ...totals }]) => ({
      id: `meal-${mealKey}`,
      mealName,
      mealType: mealKey.startsWith('dish:') ? 'Plato libre' : mealKey.slice('type:'.length),
      totals,
      isExtra: false
    })),
    ...extraConsumptions.map(extra => ({
      id: `extra-${extra.id}`,
      mealName: 'Extra',
      totals: extra,
      extraId: extra.id,
      isExtra: true
    }))
  ].sort((a, b) => {
    if (a.isExtra) return b.isExtra ? 0 : 1;
    if (b.isExtra) return -1;

    const aOrder = MEAL_TYPES.indexOf(a.mealType);
    const bOrder = MEAL_TYPES.indexOf(b.mealType);
    const normalizedAOrder = aOrder === -1 ? MEAL_TYPES.length : aOrder;
    const normalizedBOrder = bOrder === -1 ? MEAL_TYPES.length : bOrder;
    return normalizedAOrder - normalizedBOrder;
  });
  const mealTypeCount = Object.keys(mealTotals).length + (extraConsumptions.length ? 1 : 0);
  const selectedDay = parseDateKey(selectedDate);
  const selectedMonthKey = selectedDate.slice(0, 7);
  const selectedMonthDate = parseDateKey(`${selectedMonthKey}-01`);
  const selectedMonthLabel = formatMonthYear(selectedMonthDate);
  const selectedDateLabel = selectedDay.toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });

  const weekDays = useMemo(() => {
    const firstDay = parseDateKey(selectedDate);
    firstDay.setDate(firstDay.getDate() - ((firstDay.getDay() + 6) % 7));
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(firstDay);
      date.setDate(firstDay.getDate() + index);
      return date;
    });
  }, [selectedDate]);

  const calendarDays = useMemo(() => {
    const [year, month] = calendarMonth.split('-').map(Number);
    const firstDay = new Date(year, month - 1, 1);
    const firstWeekday = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month, 0).getDate();
    return [
      ...Array(firstWeekday).fill(null),
      ...Array.from({ length: daysInMonth }, (_, index) => index + 1)
    ];
  }, [calendarMonth]);

  const monthlyStats = useMemo(() => {
    const monthDates = Object.keys(totalsByDate).filter(date => (
      date.startsWith(selectedMonthKey) && date < today
    ));
    const monthRecords = Object.entries(dailyRecords || {}).filter(([date]) => (
      date.startsWith(selectedMonthKey) && date < today
    ));
    const burnedCalories = monthRecords
      .map(([, record]) => record?.burnedCalories)
      .filter(value => (
        value !== '' && value !== null && value !== undefined && Number.isFinite(Number(value))
      ))
      .map(Number);
    const totals = monthDates.reduce((sum, date) => {
      Object.keys(EMPTY_TOTALS).forEach(key => {
        sum[key] += totalsByDate[date][key];
      });
      return sum;
    }, { ...EMPTY_TOTALS });
    const days = monthDates.length || 1;

    return {
      loggedDays: monthDates.length,
      averageKcal: Math.round(totals.kcal / days),
      averageProtein: Math.round(totals.protein / days),
      averageFats: Math.round(totals.fats / days),
      averageCarbs: Math.round(totals.carbs / days),
      averageFiber: Math.round(totals.fiber / days),
      creatineDays: monthRecords.filter(([, record]) => record?.creatineTaken).length,
      averageBurned: burnedCalories.length
        ? Math.round(burnedCalories.reduce((sum, value) => sum + value, 0) / burnedCalories.length)
        : null
    };
  }, [dailyRecords, selectedMonthKey, totalsByDate]);

  const intervalStats = useMemo(() => {
    const intervalDates = Object.keys(totalsByDate).filter(date => (
      date >= averageStartDate && date <= averageEndDate
    ));
    const intervalRecords = Object.entries(dailyRecords || {}).filter(([date]) => (
      date >= averageStartDate && date <= averageEndDate
    ));
    const burnedCalories = intervalRecords
      .map(([, record]) => record?.burnedCalories)
      .filter(value => (
        value !== '' && value !== null && value !== undefined && Number.isFinite(Number(value))
      ))
      .map(Number);
    const totals = intervalDates.reduce((sum, date) => {
      Object.keys(EMPTY_TOTALS).forEach(key => {
        sum[key] += totalsByDate[date][key];
      });
      return sum;
    }, { ...EMPTY_TOTALS });
    const days = intervalDates.length || 1;

    return {
      loggedDays: intervalDates.length,
      averageKcal: Math.round(totals.kcal / days),
      averageProtein: Math.round(totals.protein / days),
      averageFats: Math.round(totals.fats / days),
      averageCarbs: Math.round(totals.carbs / days),
      averageFiber: Math.round(totals.fiber / days),
      creatineDays: intervalRecords.filter(([, record]) => record?.creatineTaken).length,
      averageBurned: burnedCalories.length
        ? Math.round(burnedCalories.reduce((sum, value) => sum + value, 0) / burnedCalories.length)
        : null
    };
  }, [averageEndDate, averageStartDate, dailyRecords, totalsByDate]);
  const invalidAverageRange = (
    !averageStartDate ||
    !averageEndDate ||
    averageStartDate > averageEndDate ||
    averageStartDate > yesterday ||
    averageEndDate > yesterday
  );
  const displayedStats = customAverageRange ? intervalStats : monthlyStats;

  const downloadIntervalPdf = async () => {
    if (invalidAverageRange) return;

    setCustomAverageRange(true);
    setPdfError('');
    try {
      const { jsPDF } = await import('jspdf');
      const pdf = new jsPDF({ orientation: 'landscape' });
      const rows = [
        ['Días registrados', String(intervalStats.loggedDays)],
        ['Promedio kcal consumidas', `${intervalStats.averageKcal} kcal`],
        ['Promedio proteína', `${intervalStats.averageProtein} g`],
        ['Promedio grasas', `${intervalStats.averageFats} g`],
        ['Promedio hidratos', `${intervalStats.averageCarbs} g`],
        ['Promedio fibra', `${intervalStats.averageFiber} g`],
        ['Días con creatina', String(intervalStats.creatineDays)],
        ['Promedio kcal quemadas', intervalStats.averageBurned === null
          ? 'Sin datos'
          : `${intervalStats.averageBurned} kcal`]
      ];
      const dailyRowsByMonth = new Map();
      const intervalDate = parseDateKey(averageStartDate);
      const intervalLastDate = parseDateKey(averageEndDate);
      while (intervalDate <= intervalLastDate) {
        const date = toDateKey(intervalDate);
        const totals = totalsByDate[date] || EMPTY_TOTALS;
        const record = dailyRecords?.[date];
        const burnedCalories = record?.burnedCalories;
        const monthKey = date.slice(0, 7);
        const monthRows = dailyRowsByMonth.get(monthKey) || [];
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
        ]);
        dailyRowsByMonth.set(monthKey, monthRows);
        intervalDate.setDate(intervalDate.getDate() + 1);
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
      ];
      const columnWidths = [36, 34, 32, 32, 32, 26, 34, 39];
      const tableX = 16;
      const headerHeight = 5;
      const rowHeight = 4.5;
      const drawTable = (dailyRows, tableStartY) => {
        let tableY = tableStartY;
        const tableWidth = columnWidths.reduce((sum, width) => sum + width, 0);
        pdf.setFillColor(38, 41, 48);
        pdf.rect(tableX, tableY, tableWidth, headerHeight, 'F');
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(7);
        pdf.setTextColor(255, 255, 255);
        let x = tableX;
        tableHeaders.forEach((header, index) => {
          pdf.text(header, x + columnWidths[index] / 2, tableY + 3.5, { align: 'center' });
          x += columnWidths[index];
        });
        pdf.setTextColor(0, 0, 0);
        tableY += headerHeight;

        dailyRows.forEach((dailyRow, rowIndex) => {
          if (rowIndex % 2 === 1) {
            pdf.setFillColor(243, 244, 246);
            pdf.rect(tableX, tableY, tableWidth, rowHeight, 'F');
          }
          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(7);
          let cellX = tableX;
          dailyRow.forEach((value, columnIndex) => {
            pdf.text(value, cellX + columnWidths[columnIndex] / 2, tableY + 3.1, { align: 'center' });
            cellX += columnWidths[columnIndex];
          });
          tableY += rowHeight;
        });

      };

      [...dailyRowsByMonth.entries()].forEach(([monthKey, dailyRows], monthIndex) => {
        if (monthIndex > 0) pdf.addPage('a4', 'landscape');

        if (monthIndex === 0) {
          pdf.setFontSize(15);
          pdf.setFont('helvetica', 'bold');
          pdf.text('Resumen nutricional', tableX, 10);
          pdf.setFontSize(9);
          pdf.setFont('helvetica', 'normal');
          pdf.text(`Intervalo: ${formatPdfDateLabel(averageStartDate)} - ${formatPdfDateLabel(averageEndDate)}`, tableX, 16);
          pdf.setFontSize(9);
          pdf.setFont('helvetica', 'bold');
          pdf.text('Resumen del intervalo', tableX, 24);

          rows.forEach(([label, value], index) => {
            const column = index % 4;
            const row = Math.floor(index / 4);
            const x = tableX + column * 66;
            const y = 31 + row * 5;
            pdf.setFontSize(7);
            pdf.setFont('helvetica', 'normal');
            pdf.text(label, x, y);
            const valueX = x + pdf.getTextWidth(label) + 2;
            pdf.setFont('helvetica', 'bold');
            pdf.text(value, valueX, y);
          });
        }

        const monthTitleY = monthIndex === 0 ? 43 : 14;
        const tableStartY = monthIndex === 0 ? 47 : 19;
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'bold');
        pdf.text('Detalle diario', tableX, monthTitleY);
        drawTable(dailyRows, tableStartY);
      });

      const fileName = `resumen-nutricional-${averageStartDate}-${averageEndDate}-${Date.now()}.pdf`;
      if (Capacitor.isNativePlatform()) {
        const [{ Directory, Filesystem }, { Share }] = await Promise.all([
          import('@capacitor/filesystem'),
          import('@capacitor/share')
        ]);
        const base64Pdf = pdf.output('datauristring').split(',')[1];
        const { uri } = await Filesystem.writeFile({
          path: fileName,
          data: base64Pdf,
          directory: Directory.Cache
        });
        const fileInfo = await Filesystem.stat({
          path: fileName,
          directory: Directory.Cache
        });
        if (fileInfo.size === 0) {
          throw new Error('El archivo PDF generado está vacío.');
        }
        await Share.share({
          title: 'Resumen nutricional',
          files: [uri],
          dialogTitle: 'Guardar o compartir resumen'
        });
      } else {
        pdf.save(fileName);
      }
    } catch (error) {
      if (error?.message === 'Share canceled' || error?.errorMessage === 'Share canceled') {
        setPdfError('');
        return;
      }
      console.error('No se pudo generar el PDF del resumen nutricional.', error);
      setPdfError('No se pudo generar el PDF. Inténtalo de nuevo.');
    }
  };

  const monthGridLabel = formatMonthYear(parseDateKey(`${calendarMonth}-01`));

  const changeCalendarMonth = (offset) => {
    const [year, month] = calendarMonth.split('-').map(Number);
    const nextMonth = new Date(year, month - 1 + offset, 1);
    setCalendarMonth(toDateKey(nextMonth).slice(0, 7));
  };

  const updateDailyRecord = (field, value) => {
    setDailyRecords(previous => ({
      ...previous,
      [selectedDate]: {
        ...(previous[selectedDate] || {}),
        [field]: value
      }
    }));
  };

  const addExtra = (event) => {
    event.preventDefault();
    const invalid = EXTRA_FIELDS.some(({ key }) => (
      extraMacros[key] === '' || !Number.isFinite(Number(extraMacros[key])) || Number(extraMacros[key]) < 0
    ));
    if (invalid) return;

    setConsumptions(previous => [...previous, {
      id: Date.now(),
      date: selectedDate,
      meal: 'Extra',
      foodName: 'Extra',
      isManual: true,
      grams: null,
      ...Object.fromEntries(EXTRA_FIELDS.map(({ key }) => [key, Number(extraMacros[key])]))
    }]);
    setExtraFormOpen(false);
    setExtraMacros({ kcal: '', protein: '', fats: '', carbs: '', fiber: '' });
  };

  const deleteExtra = (id) => {
    if (!window.confirm('¿Eliminar este extra?')) return;
    setConsumptions(previous => previous.filter(consumption => (
      consumption.id !== id || !isExtra(consumption)
    )));
  };

  const openCalendar = () => {
    setCalendarMonth(selectedMonthKey);
    setCalendarOpen(true);
  };

  const caloriesPercentage = selectedGoals.calories > 0
    ? (selectedTotals.kcal / selectedGoals.calories) * 100
    : 0;
  const caloriesProgress = Math.max(0, Math.min(caloriesPercentage, 100));

  const handleWeekSwipeStart = (event) => {
    weekSwipeStartX.current = event.touches[0]?.clientX ?? null;
  };

  const handleWeekSwipeEnd = (event) => {
    const startX = weekSwipeStartX.current;
    const endX = event.changedTouches[0]?.clientX;
    weekSwipeStartX.current = null;

    if (startX === null || endX === undefined || Math.abs(endX - startX) < 50) return;

    const movingToNextWeek = endX < startX;
    const nextDate = parseDateKey(selectedDate);
    nextDate.setDate(nextDate.getDate() + (movingToNextWeek ? 7 : -7));
    setWeekSlide(movingToNextWeek ? 'is-sliding-next' : 'is-sliding-previous');
    setWeekSlideKey(previousKey => previousKey + 1);
    setSelectedDate(toDateKey(nextDate));
  };

  return (
    <div className="dashboard">
      <section className="summary-topline">
        <div>
          <p className="eyebrow">RESUMEN DIARIO</p>
          <h2>{selectedDate === today ? 'Hoy' : selectedDateLabel}</h2>
        </div>
        <button className="icon-button calendar-open-button" type="button" onClick={openCalendar} aria-label="Abrir calendario">
          <Calendar size={20} />
        </button>
      </section>

      <section
        className="week-strip"
        aria-label="Seleccionar día de la semana. Desliza horizontalmente para cambiar de semana"
        onTouchStart={handleWeekSwipeStart}
        onTouchEnd={handleWeekSwipeEnd}
        onTouchCancel={() => { weekSwipeStartX.current = null; }}
      >
        <div
          key={weekSlideKey}
          className={`week-strip-content ${weekSlide}`}
          onAnimationEnd={() => setWeekSlide('')}
        >
          {weekDays.map(date => {
            const dateKey = toDateKey(date);
            const dayTotals = totalsByDate[dateKey] || EMPTY_TOTALS;
            const dayGoals = getGoalsForDate(goalHistory, dateKey, goals);
            return (
              <button
                type="button"
                key={dateKey}
                className={`week-day ${dateKey === selectedDate ? 'is-selected' : ''} ${dateKey === today ? 'is-today' : ''}`}
                onClick={() => setSelectedDate(dateKey)}
                aria-label={date.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
                aria-pressed={dateKey === selectedDate}
              >
                <span className="week-day-name">{WEEKDAY_LABELS[date.getDay()]}</span>
                <span className="week-day-ring">
                  <MacroRings totals={dayTotals} goals={dayGoals} />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className={`calories-card ${caloriesPercentage > 100 ? 'is-over-target' : ''}`}>
        <div className="calories-heading">
          <div>
            <span>Calorías ingeridas</span>
            <strong>{Math.round(selectedTotals.kcal)} <small>/ {selectedGoals.calories} kcal</small></strong>
            <span className="calories-remaining">
              {remainingText(selectedTotals.kcal, Number(selectedGoals.calories) || 0, 'kcal')}
            </span>
          </div>
        </div>
        <div className="calories-progress">
          <div className="calories-track">
            <span style={{ width: `${caloriesProgress}%` }} />
          </div>
          <span className="calories-percent">{Math.round(caloriesPercentage)}%</span>
        </div>
      </section>

      <section className="daily-macros-section">
        <div className="macro-grid">
          {MACROS.map(macro => {
            const target = Number(selectedGoals[macro.key]) || 0;
            const current = selectedTotals[macro.key];
            const progressPercentage = target > 0 ? (current / target) * 100 : 0;
            const progress = Math.max(0, Math.min(progressPercentage, 100));
            return (
              <article
                className={`macro-card ${progressPercentage > 100 ? 'is-over-target' : ''}`}
                key={macro.key}
                style={{
                  '--macro-color': macro.color,
                  '--macro-rgb': macro.rgb,
                  '--macro-progress-color': macro.progressColor
                }}
              >
                <div className="macro-card-copy">
                  <span className="macro-card-label">{macro.label}</span>
                  <strong>{formatAmount(current)}<small> / {formatAmount(target)} g</small></strong>
                  <span className="macro-card-remaining">{remainingText(current, target, 'g')}</span>
                </div>
                <div className="macro-card-progress">
                  <div className="macro-progress-track">
                    <span style={{ width: `${progress}%` }} />
                  </div>
                  <span className="macro-card-percent">{Math.round(progressPercentage)}%</span>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <button
        className="add-meal-fab"
        type="button"
        onClick={() => navigateToTab('registro')}
        disabled={selectedDate !== today}
        title={selectedDate !== today ? 'Solo puedes añadir comidas para hoy' : undefined}
      >
        <Plus size={20} />
        <span>Agregar comida</span>
      </button>

      <section className="daily-habits-grid">
        <label className="habit-tile creatine-tile">
          <span>Creatina</span>
          <input
            type="checkbox"
            checked={dailyRecords[selectedDate]?.creatineTaken ?? false}
            onChange={event => updateDailyRecord('creatineTaken', event.target.checked)}
          />
        </label>
        <label className="habit-tile burned-tile">
          <span className="burned-tile-label">Calorías quemadas</span>
          <span className="burned-input-row">
            <input
              type="number"
              min="0"
              step="1"
              value={dailyRecords[selectedDate]?.burnedCalories ?? ''}
              onChange={event => updateDailyRecord(
                'burnedCalories',
                event.target.value === '' ? null : Number(event.target.value)
              )}
              placeholder="Añadir"
              onWheel={event => event.currentTarget.blur()}
            />
            <span className="burned-input-unit">Kcal</span>
          </span>
        </label>
      </section>

      <section className="meals-section">
        <button
          type="button"
          className="meals-section-toggle"
          onClick={() => setMealsExpanded(expanded => !expanded)}
          aria-expanded={mealsExpanded}
        >
          <span>
            <strong>Comidas registradas</strong>
            <small>{mealTypeCount} {mealTypeCount === 1 ? 'tipo de comida' : 'tipos de comida'}</small>
          </span>
          <ChevronRight size={18} className={mealsExpanded ? 'is-expanded' : ''} />
        </button>
        {mealsExpanded && (
          <div className="meals-content">
            {mealRows.length ? (
              <div className="summary-meals-wrap">
                <table className="summary-meals-table">
                  <thead>
                    <tr>
                      <th>Comida</th>
                      <th>Kcal</th>
                      <th>Pro</th>
                      <th>Gra</th>
                      <th>Hid</th>
                      <th>Fib</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mealRows.map(({ id, mealName, totals, extraId, isExtra: extraRow }) => (
                      <tr key={id}>
                        <td>
                          {extraRow ? (
                            <div className="extra-meal-cell">
                              <span>{mealName}</span>
                              <button
                                type="button"
                                className="delete-extra-button"
                                onClick={() => deleteExtra(extraId)}
                                aria-label="Eliminar extra"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ) : mealName}
                        </td>
                        <td>{Math.round(totals.kcal)}</td>
                        <td>{formatAmount(totals.protein)}g</td>
                        <td>{formatAmount(totals.fats)}g</td>
                        <td>{formatAmount(totals.carbs)}g</td>
                        <td>{formatAmount(totals.fiber)}g</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="empty-day-message">Aún no hay comidas para este día.</p>
            )}

            <button
              type="button"
              className="add-extra-toggle"
              onClick={() => setExtraFormOpen(open => !open)}
            >
              <Plus size={16} /> Añadir extra manual
            </button>
            {extraFormOpen && (
              <form className="extra-form" onSubmit={addExtra}>
                <div className="extra-form-grid">
                  {EXTRA_FIELDS.map(field => (
                    <label key={field.key}>
                      <span>{field.label}</span>
                      <input
                        type="number"
                        min="0"
                        step={field.step}
                        required
                        value={extraMacros[field.key]}
                        onChange={event => setExtraMacros(previous => ({
                          ...previous,
                          [field.key]: event.target.value
                        }))}
                      />
                    </label>
                  ))}
                </div>
                <button type="submit" className="save-extra-button">Guardar extra</button>
              </form>
            )}
          </div>
        )}
      </section>

      <details className="monthly-summary">
        <summary>
          <span>
            {customAverageRange
              ? averageStartDate && averageEndDate
                ? `Resumen del ${formatDateLabel(averageStartDate)} al ${formatDateLabel(averageEndDate)}`
                : 'Resumen del intervalo'
              : `Resumen de ${selectedMonthLabel}`}
          </span>
          <ChevronRight size={18} aria-hidden="true" />
        </summary>
        <div className="monthly-range-controls">
          <label>
            <span>Desde</span>
            <input
              type="date"
              value={averageStartDate}
              max={averageEndDate && averageEndDate < yesterday ? averageEndDate : yesterday}
              onChange={event => {
                setCustomAverageRange(true);
                setAverageStartDate(event.target.value);
              }}
            />
          </label>
          <label>
            <span>Hasta</span>
            <input
              type="date"
              value={averageEndDate}
              min={averageStartDate || undefined}
              max={yesterday}
              onChange={event => {
                setCustomAverageRange(true);
                setAverageEndDate(event.target.value);
              }}
            />
          </label>
        </div>
        {customAverageRange && !invalidAverageRange && (
          <p className="interval-range-label">
            {formatDateLabel(averageStartDate)} – {formatDateLabel(averageEndDate)}
          </p>
        )}
        {invalidAverageRange && (
          <p className="interval-range-error" role="alert">
            Para descargar PDF selecciona las dos fechas de un intervalo válido hasta ayer, no se puede incluir el día actual.
          </p>
        )}
        <div className="monthly-summary-grid">
          <MonthlyStat label="Días registrados" value={displayedStats.loggedDays} />
          <MonthlyStat label="Promedio kcal" value={displayedStats.averageKcal} />
          <MonthlyStat label="Promedio proteína" value={`${displayedStats.averageProtein} g`} />
          <MonthlyStat label="Promedio grasas" value={`${displayedStats.averageFats} g`} />
          <MonthlyStat label="Promedio hidratos" value={`${displayedStats.averageCarbs} g`} />
          <MonthlyStat label="Promedio fibra" value={`${displayedStats.averageFiber} g`} />
          <MonthlyStat label="Días con creatina" value={displayedStats.creatineDays} />
          <MonthlyStat label="Promedio kcal quemadas" value={displayedStats.averageBurned === null ? '—' : `${displayedStats.averageBurned} kcal`} />
        </div>
        <button
          type="button"
          className="download-summary-button"
          onClick={downloadIntervalPdf}
          disabled={invalidAverageRange}
        >
          Descargar PDF
        </button>
        {pdfError && <p className="interval-range-error" role="alert">{pdfError}</p>}
      </details>

      {calendarOpen && (
        <div className="calendar-overlay" onMouseDown={event => {
          if (event.target === event.currentTarget) setCalendarOpen(false);
        }}>
          <section className="calendar-modal" role="dialog" aria-modal="true" aria-labelledby="calendar-title">
            <header className="calendar-modal-header">
              <div>
                <p className="eyebrow">SELECCIONAR FECHA</p>
                <h2 id="calendar-title">{monthGridLabel}</h2>
              </div>
              <button className="icon-button" type="button" onClick={() => setCalendarOpen(false)} aria-label="Cerrar calendario">
                <X size={20} />
              </button>
            </header>
            <div className="calendar-month-controls">
              <button className="icon-button" type="button" onClick={() => changeCalendarMonth(-1)} aria-label="Mes anterior">
                <ChevronLeft size={20} />
              </button>
              <span>{monthGridLabel}</span>
              <button className="icon-button" type="button" onClick={() => changeCalendarMonth(1)} aria-label="Mes siguiente">
                <ChevronRight size={20} />
              </button>
            </div>
            <div className="calendar-grid">
              {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((day, index) => (
                <span className="calendar-weekday" key={`${day}-${index}`}>{day}</span>
              ))}
              {calendarDays.map((day, index) => {
                if (!day) return <span className="calendar-empty" key={`empty-${index}`} />;
                const [year, month] = calendarMonth.split('-').map(Number);
                const date = toDateKey(new Date(year, month - 1, day));
                const dayTotals = totalsByDate[date] || EMPTY_TOTALS;
                const dayGoals = getGoalsForDate(goalHistory, date, goals);
                return (
                  <button
                    type="button"
                    className={`calendar-day ${date === selectedDate ? 'is-selected' : ''} ${date === today ? 'is-today' : ''}`}
                    key={date}
                    onClick={() => {
                      setSelectedDate(date);
                      setCalendarOpen(false);
                    }}
                    aria-label={parseDateKey(date).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}
                    aria-pressed={date === selectedDate}
                  >
                    <span className="calendar-day-number">{day}</span>
                    <MacroRings className="calendar-day-rings" totals={dayTotals} goals={dayGoals} />
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function MonthlyStat({ label, value }) {
  return (
    <div className="monthly-stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export default Dashboard;
