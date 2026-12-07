import React, { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import MealReminderSettings from '../components/MealReminderSettings';
import '../styles/Objetivos.css';

const MACRO_GOALS = [
  { key: 'protein', label: 'Proteína', color: '#5CCBFF' },
  { key: 'fats', label: 'Grasas', color: '#FFE600' },
  { key: 'carbs', label: 'Hidratos', color: '#F472B6' },
  { key: 'fiber', label: 'Fibra', color: '#00E65B' }
];

function Objetivos({ goals, setGoals, goalsReady = true }) {
  const [formGoals, setFormGoals] = useState(goals);
  const [alert, setAlert] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFormGoals(goals);
  }, [goals]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const saved = await setGoals(formGoals);
      if (saved === false) {
        showAlert('No se pudieron guardar los objetivos. Comprueba la conexión e inténtalo de nuevo.', 'error');
        return;
      }
      showAlert('Objetivos guardados correctamente', 'success');
    } catch (error) {
      console.error('Error guardando objetivos', error);
      showAlert('No se pudieron guardar los objetivos. Inténtalo de nuevo.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const showAlert = (message, type) => {
    setAlert({ message, type });
    setTimeout(() => setAlert(null), 3000);
  };

  return (
    <div className="objetivos">
      {alert && (
        <div className={`alert alert-${alert.type} show`} role={alert.type === 'error' ? 'alert' : 'status'}>
          {alert.message}
        </div>
      )}

      <section className="goals-editor">
        <header className="goals-heading">
          <p className="goals-eyebrow">OBJETIVOS DIARIOS</p>
          <h2>Mis objetivos</h2>
        </header>

        <label
          className="goal-tile calorie-goal-tile"
          htmlFor="goal-calories"
          style={{ '--goal-color': '#9B3DFF' }}
        >
          <span className="goal-label">Calorías</span>
          <span className="goal-input-row">
            <input
              id="goal-calories"
              type="number"
              min="0"
              step="1"
              value={formGoals.calories}
              onChange={(e) => setFormGoals({ ...formGoals, calories: parseInt(e.target.value) })}
            />
            <span className="goal-unit">Kcal/día</span>
          </span>
        </label>

        <div className="goals-grid">
          {MACRO_GOALS.map(({ key, label, color }) => (
            <label
              className="goal-tile macro-goal-tile"
              key={key}
              style={{ '--goal-color': color }}
              htmlFor={`goal-${key}`}
            >
              <span className="goal-label">{label}</span>
              <span className="goal-input-row">
                <input
                  id={`goal-${key}`}
                  type="number"
                  min="0"
                  step="1"
                  value={formGoals[key] ?? (key === 'fiber' ? 30 : '')}
                  onChange={(e) => setFormGoals({ ...formGoals, [key]: parseInt(e.target.value) })}
                />
                <span className="goal-unit">g/día</span>
              </span>
            </label>
          ))}
        </div>

        <button
          className="btn btn-primary goals-save-button"
          onClick={handleSave}
          disabled={!goalsReady || saving}
        >
          {saving ? 'Guardando…' : 'Guardar objetivos'}
        </button>
      </section>

      <MealReminderSettings />

      <section className="goal-guidance">
        <details className="goal-guidance-panel">
          <summary>
            <span>Cálculo orientativo de objetivos</span>
            <ChevronRight size={18} aria-hidden="true" />
          </summary>
          <div className="goal-guidance-content">
            <p className="guidance-intro">Fórmulas recomendadas según actividad:</p>
            <div className="formula-list">
              <div className="formula-row">
                <h4>Sedentario (poco ejercicio)</h4>
                <p>Calorías: Peso (kg) × 25-28</p>
                <p>Proteína: Peso (kg) × 1.2-1.6 g</p>
                <p>Grasas: 20-30% de calorías totales</p>
                <p>Hidratos: el resto</p>
              </div>
              <div className="formula-row">
                <h4>Moderadamente activo (3-4 días/semana)</h4>
                <p>Calorías: Peso (kg) × 30-35</p>
                <p>Proteína: Peso (kg) × 1.6-2.2 g</p>
                <p>Grasas: 25-35% de calorías totales</p>
                <p>Hidratos: el resto</p>
              </div>
              <div className="formula-row">
                <h4>Muy activo (5-6 días/semana)</h4>
                <p>Calorías: Peso (kg) × 35-40</p>
                <p>Proteína: Peso (kg) × 2.2-2.6 g</p>
                <p>Grasas: 25-30% de calorías totales</p>
                <p>Hidratos: el resto</p>
              </div>
            </div>
            <p className="guidance-disclaimer">
              Estos son valores de referencia generales. Para un plan personalizado, consulta con un nutricionista o dietista profesional.
            </p>
          </div>
        </details>

        <details className="goal-guidance-panel">
          <summary>
            <span>Consejos para establecer objetivos</span>
            <ChevronRight size={18} aria-hidden="true" />
          </summary>
          <ul className="tips-list">
            <li>Sé realista con tus metas iniciales</li>
            <li>Ajusta según cómo te sientas después de 2 semanas</li>
            <li>La proteína es lo más importante (1.6-2.2 g/kg)</li>
            <li>No reduzcas grasas por debajo del 20% de calorías</li>
            <li>Los hidratos son flexibles según tu energía</li>
            <li>Revisa tus objetivos cada mes</li>
          </ul>
        </details>
      </section>
    </div>
  );
}

export default Objetivos;
