import React, { lazy, Suspense, useState, useEffect, useRef } from 'react';
import { Capacitor } from '@capacitor/core';
import packageJson from '../package.json';
import { Home, ClipboardList, Utensils, Target } from 'lucide-react';
import { useLocalStorage } from './hooks/useLocalStorage';
import AccountButton from './components/AccountButton';
import { getLocalDateKey } from './utils/date';
import { recordGoalChange } from './utils/goalHistory';
import './App.css';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Registro = lazy(() => import('./pages/Registro'));
const Alimentos = lazy(() => import('./pages/Alimentos'));
const Objetivos = lazy(() => import('./pages/Objetivos'));

const APP_VERSION = packageJson.version || 'dev';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const appRef = useRef(null);
  const [foods, setFoods] = useLocalStorage('foods', []);
  const [consumptions, setConsumptions] = useLocalStorage('consumptions', []);
  const [goals, setGoals, goalsReady] = useLocalStorage('goals', getDefaultGoals());
  const [goalHistory, setGoalHistory, goalHistoryReady] = useLocalStorage('goalHistory', []);
  const [dailyRecords, setDailyRecords] = useLocalStorage('dailyRecords', {});

  const saveGoals = async (nextGoals) => {
    if (!goalsReady || !goalHistoryReady) {
      console.error('No se pueden guardar objetivos antes de cargar los datos actuales.')
      return false
    }

    const effectiveDate = getLocalDateKey(new Date());
    const updatedHistory = recordGoalChange(goalHistory, goals, nextGoals, effectiveDate);
    const [historySaved, goalsSaved] = await Promise.all([
      setGoalHistory(updatedHistory),
      setGoals(nextGoals)
    ])
    return historySaved && goalsSaved
  };

  useEffect(() => {
    const normalizedGoals = {
      ...getDefaultGoals(),
      ...goals,
      fiber: Number(goals?.fiber ?? getDefaultGoals().fiber)
    };

    if (JSON.stringify(goals ?? {}) !== JSON.stringify(normalizedGoals)) {
      setGoals(normalizedGoals);
    }
  }, [goals, setGoals]);

  useEffect(() => {
    appRef.current?.scrollTo(0, 0);
  }, [activeTab]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return undefined;

    let cancelled = false;
    let listener;
    import('@capacitor/local-notifications')
      .then(({ LocalNotifications }) => LocalNotifications.addListener(
        'localNotificationActionPerformed',
        ({ notification }) => {
          if (notification.extra?.destination === 'registro') {
            setActiveTab('registro');
          }
        }
      ))
      .then(handle => {
        if (cancelled) {
          handle.remove();
          return;
        }
        listener = handle;
      })
      .catch(error => {
        console.error('No se pudo registrar la acción de los recordatorios locales.', error);
      });

    return () => {
      cancelled = true;
      listener?.remove();
    };
  }, []);

  const tabs = [
    { id: 'dashboard', label: 'Hoy', Icon: Home, component: Dashboard },
    { id: 'registro', label: 'Registrar', Icon: ClipboardList, component: Registro },
    { id: 'alimentos', label: 'Alimentos', Icon: Utensils, component: Alimentos },
    { id: 'objetivos', label: 'Objetivos', Icon: Target, component: Objetivos }
  ];

  const currentComponent = tabs.find(t => t.id === activeTab)?.component;
  const CurrentComponent = currentComponent;

  return (
    <div className="app app-dark" ref={appRef}>
      <header className="app-header">
        <div className="brand-lockup">
          <img className="brand-mark" src="/nutrack-mark.png" alt="" />
          <div className="brand-copy">
            <h1>Nutrack</h1>
            <div className="app-version">v{APP_VERSION}</div>
          </div>
        </div>
        <AccountButton />
      </header>

      <main className="tab-content">
        {CurrentComponent && (
          <Suspense
            fallback={(
              <div className="tab-loading" role="status" aria-live="polite">
                <img src="/nutrack-mark.png" alt="" />
                <span>Cargando sección…</span>
              </div>
            )}
          >
            <CurrentComponent
              foods={foods}
              setFoods={setFoods}
              consumptions={consumptions}
              setConsumptions={setConsumptions}
              dailyRecords={dailyRecords}
              setDailyRecords={setDailyRecords}
              goals={goals}
              goalHistory={goalHistory}
              setGoals={activeTab === 'objetivos' ? saveGoals : setGoals}
              goalsReady={goalsReady && goalHistoryReady}
              navigateToTab={setActiveTab}
            />
          </Suspense>
        )}
      </main>

      <nav className="bottom-nav" aria-label="Navegación principal">
        {tabs.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className={`bottom-nav-button ${activeTab === id ? 'active' : ''}`}
            onClick={() => setActiveTab(id)}
            aria-current={activeTab === id ? 'page' : undefined}
          >
            <Icon size={20} strokeWidth={2} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

export function getDefaultGoals() {
  return {
    calories: 2200,
    protein: 220,
    fats: 65,
    carbs: 165,
    fiber: 30
  };
}

export default App;
