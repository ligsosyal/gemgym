import React, { useState, useCallback } from 'react';
import {
  LayoutDashboard,
  Dumbbell,
  Footprints,
  TrendingUp,
  Utensils,
  LogOut,
  Cloud,
  CloudOff,
  Loader2,
} from 'lucide-react';
import { AuthProvider, useAuth, getDisplayUsername } from './contexts/AuthContext';
import { useUserData } from './hooks/useUserData';
import { WEEKLY_DAYS } from './data/programData';
import LoginScreen from './components/LoginScreen';
import DashboardTab from './components/DashboardTab';
import WorkoutTab from './components/WorkoutTab';
import CardioTab from './components/CardioTab';
import ProgressTab from './components/ProgressTab';
import NutritionTab from './components/NutritionTab';
import RestTimer from './components/RestTimer';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Genel Bakış', icon: LayoutDashboard },
  { id: 'workout', label: 'Antrenman', icon: Dumbbell },
  { id: 'cardio', label: 'Kardiyo', icon: Footprints },
  { id: 'progress', label: 'Gelişim', icon: TrendingUp },
  { id: 'nutrition', label: 'Beslenme', icon: Utensils },
];

function MainApp() {
  const { user, loading, logout } = useAuth();
  const { data, persistData, syncStatus, syncError } = useUserData(user);

  const todayJs = new Date().getDay();
  const defaultDay = (WEEKLY_DAYS.find((d) => d.dayIndex === todayJs) || WEEKLY_DAYS[0]).key;

  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedDayKey, setSelectedDayKey] = useState(defaultDay);

  // Rest Timer state
  const [timer, setTimer] = useState({ secondsLeft: 0, totalSeconds: 0, label: '' });

  const startTimer = useCallback((seconds, label) => {
    setTimer({ secondsLeft: seconds, totalSeconds: seconds, label });
  }, []);

  const tickTimer = useCallback(() => {
    setTimer((t) => ({ ...t, secondsLeft: Math.max(0, t.secondsLeft - 1) }));
  }, []);

  const resetTimer = useCallback(() => {
    setTimer((t) => ({ ...t, secondsLeft: t.totalSeconds }));
  }, []);

  const addTimer = useCallback((extra) => {
    setTimer((t) => ({
      ...t,
      secondsLeft: t.secondsLeft + extra,
      totalSeconds: t.totalSeconds + extra,
    }));
  }, []);

  const closeTimer = useCallback(() => {
    setTimer({ secondsLeft: 0, totalSeconds: 0, label: '' });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-3 text-slate-300">
        <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
        <p className="text-sm">GemGym yükleniyor...</p>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  const displayName = getDisplayUsername(user);

  const handleGoToDay = (dayKey) => {
    setSelectedDayKey(dayKey);
    setActiveTab('workout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-20 lg:pb-8">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-slate-950/90 backdrop-blur border-b border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 text-slate-950 flex items-center justify-center shadow">
              <Dumbbell className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-white">
                Gem<span className="text-emerald-400">Gym</span>
              </span>
              <span className="hidden sm:inline-block ml-2 text-xs text-slate-500">
                12 Haftalık Dönüşüm
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-xl">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition ${
                    active
                      ? 'bg-emerald-500 text-slate-950 shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right User & Cloud Status */}
          <div className="flex items-center gap-2.5">
            <div
              title={syncError || 'Firebase Cloud Firestore ile canlı senkronize'}
              className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border ${
                syncStatus === 'local_fallback'
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                  : 'bg-slate-900 border-slate-800 text-emerald-400'
              }`}
            >
              {syncStatus === 'local_fallback' ? (
                <>
                  <CloudOff className="w-3.5 h-3.5" />
                  <span>Yerel Mod</span>
                </>
              ) : (
                <>
                  <Cloud className="w-3.5 h-3.5" />
                  <span>{syncStatus === 'saving' ? 'Kaydediliyor...' : 'Bulut Aktif'}</span>
                </>
              )}
            </div>

            <div className="text-xs font-semibold text-slate-300 max-w-[110px] truncate">
              @{displayName}
            </div>

            <button
              type="button"
              onClick={logout}
              title="Çıkış Yap"
              className="p-2 rounded-xl bg-slate-900 hover:bg-rose-500/15 border border-slate-800 hover:border-rose-500/30 text-slate-400 hover:text-rose-400 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Firestore Setup Notice if Fallback */}
      {syncStatus === 'local_fallback' && syncError && (
        <div className="max-w-6xl mx-auto px-4 pt-4">
          <div className="bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs rounded-xl px-4 py-3">
            <strong>Bilgi:</strong> {syncError}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        {activeTab === 'dashboard' && (
          <DashboardTab
            data={data}
            persistData={persistData}
            onGoToDay={handleGoToDay}
            onNavigate={setActiveTab}
          />
        )}
        {activeTab === 'workout' && (
          <WorkoutTab
            data={data}
            persistData={persistData}
            selectedDayKey={selectedDayKey}
            onSelectDayKey={setSelectedDayKey}
            onStartTimer={startTimer}
            onGoCardio={() => setActiveTab('cardio')}
          />
        )}
        {activeTab === 'cardio' && (
          <CardioTab data={data} persistData={persistData} />
        )}
        {activeTab === 'progress' && (
          <ProgressTab data={data} persistData={persistData} />
        )}
        {activeTab === 'nutrition' && (
          <NutritionTab data={data} persistData={persistData} />
        )}
      </main>

      {/* Floating Rest Timer */}
      <RestTimer
        secondsLeft={timer.secondsLeft}
        totalSeconds={timer.totalSeconds}
        label={timer.label}
        onTick={tickTimer}
        onReset={resetTimer}
        onAdd={addTimer}
        onClose={closeTimer}
      />

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-slate-950/95 backdrop-blur border-t border-slate-800 px-2 py-1.5">
        <div className="grid grid-cols-5 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition ${
                  active ? 'text-emerald-400 bg-emerald-500/10' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-semibold mt-0.5">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
