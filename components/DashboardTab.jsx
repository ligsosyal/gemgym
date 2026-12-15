import React from 'react';
import {
  Flame,
  Scale,
  Ruler,
  Footprints,
  Droplets,
  CheckCircle2,
  ArrowRight,
  Zap,
  Sparkles,
  Calendar,
} from 'lucide-react';
import { WEEKLY_DAYS, getPhaseForWeek, USER_BASELINE } from '../data/programData';
import { getTodayKey } from '../hooks/useUserData';
import MiniChart from './MiniChart';

export default function DashboardTab({ data, persistData, onGoToDay, onNavigate }) {
  const week = data.currentWeek || 1;
  const phase = getPhaseForWeek(week);
  const todayJs = new Date().getDay(); // 0=Sun..6=Sat
  const todayPlan = WEEKLY_DAYS.find((d) => d.dayIndex === todayJs) || WEEKLY_DAYS[0];
  const todayKey = getTodayKey();
  const habit = data.dailyHabits?.[todayKey] || {
    waterL: 0,
    creatine: false,
    proteinDone: false,
    caloriesDone: false,
  };

  // Bu haftaki tamamlanan direnç antrenmanı sayısı
  const resistanceDays = WEEKLY_DAYS.filter((d) => d.type === 'resistance' || d.type === 'conditioning');
  const completedCount = resistanceDays.filter(
    (d) => data.workouts?.[`w${week}_${d.key}`]?.completed
  ).length;

  // Bu haftaki toplam kardiyo dakikası
  const weekCardioMinutes = (data.cardioLogs || [])
    .filter((c) => Number(c.week) === Number(week))
    .reduce((acc, c) => acc + (Number(c.duration) || 0), 0);

  // En güncel kilo ve bel ölçümü
  const weightPoints = [];
  const waistPoints = [];
  for (let w = 1; w <= 12; w++) {
    const m = data.weeklyMetrics?.[`w${w}`];
    if (m?.weight) weightPoints.push({ label: `H${w}`, value: Number(m.weight) });
    if (m?.waist) waistPoints.push({ label: `H${w}`, value: Number(m.waist) });
  }

  const latestWeight = weightPoints.length ? weightPoints[weightPoints.length - 1].value : data.startWeight || 87;
  const latestWaist = waistPoints.length ? waistPoints[waistPoints.length - 1].value : data.startWaist || null;
  const weightDiff = (latestWeight - (data.startWeight || 87)).toFixed(1);

  const updateHabit = (patch) => {
    persistData((prev) => ({
      ...prev,
      dailyHabits: {
        ...prev.dailyHabits,
        [todayKey]: {
          waterL: 0,
          creatine: false,
          proteinDone: false,
          caloriesDone: false,
          ...(prev.dailyHabits?.[todayKey] || {}),
          ...patch,
        },
      },
    }));
  };

  const setCurrentWeek = (newWeek) => {
    persistData((prev) => ({ ...prev, currentWeek: Math.max(1, Math.min(12, newWeek)) }));
  };

  const todayWorkoutDone = Boolean(data.workouts?.[`w${week}_${todayPlan.key}`]?.completed);
  const todayCardioDuration = todayPlan.cardioPlan?.durationByPhase?.[phase.id] || 20;

  return (
    <div className="space-y-6">
      {/* Top Hero Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/40 border border-slate-800 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold mb-2.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{phase.name} • {phase.targetRir}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white">
              Hafta {week} / 12 — Bugün: {todayPlan.name} ({todayPlan.title})
            </h2>
            <p className="text-sm text-slate-400 mt-1">{phase.focus}</p>
          </div>

          {/* Week Switcher */}
          <div className="flex items-center gap-2 bg-slate-950/90 border border-slate-800 rounded-xl p-1.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setCurrentWeek(week - 1)}
              disabled={week <= 1}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-xs font-bold text-slate-200"
            >
              −
            </button>
            <div className="px-2 text-center">
              <div className="text-[10px] uppercase text-slate-500 font-semibold">Aktif Hafta</div>
              <div className="text-sm font-extrabold text-emerald-400">Hafta {week}</div>
            </div>
            <button
              type="button"
              onClick={() => setCurrentWeek(week + 1)}
              disabled={week >= 12}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-xs font-bold text-slate-200"
            >
              +
            </button>
          </div>
        </div>

        {/* Today Action Strip */}
        <div className="mt-5 pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
              <Calendar className="w-3.5 h-3.5 text-emerald-400" />
              {todayPlan.exercises.length > 0
                ? `${todayPlan.exercises.length} Egzersiz`
                : 'Aktif Toparlanma & Mobilite'}
            </span>
            <span className="inline-flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
              <Footprints className="w-3.5 h-3.5 text-cyan-400" />
              {todayPlan.cardioPlan.type} ({todayCardioDuration} dk)
            </span>
            {todayWorkoutDone && (
              <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                <CheckCircle2 className="w-4 h-4" /> Bugünkü seans tamamlandı!
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => onGoToDay(todayPlan.key)}
            className="inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm px-4 py-2.5 rounded-xl transition shrink-0"
          >
            <span>Bugünün Antrenmanını Aç</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Güncel Kilo</span>
            <Scale className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-white">{latestWeight} kg</div>
          <div className="text-xs text-slate-400 mt-1">
            Başlangıç: {data.startWeight || 87} kg{' '}
            <span className={Number(weightDiff) <= 0 ? 'text-emerald-400 font-semibold' : 'text-amber-400 font-semibold'}>
              ({Number(weightDiff) > 0 ? `+${weightDiff}` : weightDiff} kg)
            </span>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Bel Çevresi</span>
            <Ruler className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-extrabold text-white">
            {latestWaist ? `${latestWaist} cm` : '—'}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="text-xs text-cyan-400 hover:underline mt-1"
          >
            Haftalık ölçüm gir →
          </button>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Haftalık Direnç</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-extrabold text-white">
            {completedCount} / {resistanceDays.length}
          </div>
          <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden mt-2">
            <div
              className="h-full bg-amber-400 transition-all"
              style={{ width: `${(completedCount / resistanceDays.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span>Haftalık Kardiyo</span>
            <Footprints className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-white">
            {weekCardioMinutes} <span className="text-sm font-semibold text-slate-400">/ {phase.cardioWeeklyTarget} dk</span>
          </div>
          <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden mt-2">
            <div
              className="h-full bg-emerald-400 transition-all"
              style={{ width: `${Math.min(100, (weekCardioMinutes / phase.cardioWeeklyTarget) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Daily Habits Check-in */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-white">Bugünün Alışkanlık Takibi</h3>
            <p className="text-xs text-slate-400">Vücut rekompozisyonunun %50&apos;si mutfak, su ve toparlanmadır.</p>
          </div>
          <span className="text-xs text-slate-500 font-mono">{todayKey}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Water */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Droplets className="w-4 h-4 text-cyan-400" /> Su Tüketimi
              </span>
              <span className="text-sm font-bold text-cyan-400">
                {Number(habit.waterL || 0).toFixed(2)} / {USER_BASELINE.targetWaterL} L
              </span>
            </div>
            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden mb-3">
              <div
                className="h-full bg-cyan-400 transition-all"
                style={{ width: `${Math.min(100, ((habit.waterL || 0) / USER_BASELINE.targetWaterL) * 100)}%` }}
              />
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => updateHabit({ waterL: Math.max(0, Number(((habit.waterL || 0) - 0.25).toFixed(2))) })}
                className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300"
              >
                −0.25L
              </button>
              <button
                type="button"
                onClick={() => updateHabit({ waterL: Number(((habit.waterL || 0) + 0.25).toFixed(2)) })}
                className="flex-1 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-xs font-semibold text-cyan-300"
              >
                +0.25 L Bardak
              </button>
              <button
                type="button"
                onClick={() => updateHabit({ waterL: Number(((habit.waterL || 0) + 0.5).toFixed(2)) })}
                className="px-2.5 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-xs font-semibold text-cyan-300"
              >
                +0.5L
              </button>
            </div>
          </div>

          {/* Creatine */}
          <button
            type="button"
            onClick={() => updateHabit({ creatine: !habit.creatine })}
            className={`text-left rounded-xl p-3.5 border transition ${
              habit.creatine
                ? 'bg-emerald-500/10 border-emerald-500/40'
                : 'bg-slate-950 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-400" /> Kreatin (5 g)
              </span>
              <CheckCircle2
                className={`w-5 h-5 ${habit.creatine ? 'text-emerald-400' : 'text-slate-700'}`}
              />
            </div>
            <p className="text-xs text-slate-400">
              {habit.creatine ? 'Bugünkü 5 g kreatin alındı!' : 'Her gün 1 çay kaşığı, yüklemesiz.'}
            </p>
          </button>

          {/* Protein */}
          <button
            type="button"
            onClick={() => updateHabit({ proteinDone: !habit.proteinDone })}
            className={`text-left rounded-xl p-3.5 border transition ${
              habit.proteinDone
                ? 'bg-emerald-500/10 border-emerald-500/40'
                : 'bg-slate-950 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-slate-200">
                Protein Hedefi (165–180 g)
              </span>
              <CheckCircle2
                className={`w-5 h-5 ${habit.proteinDone ? 'text-emerald-400' : 'text-slate-700'}`}
              />
            </div>
            <p className="text-xs text-slate-400">
              {habit.proteinDone ? 'Günlük protein hedefi tamam!' : 'Kas koruma ve büyüme için kritik.'}
            </p>
          </button>

          {/* Calories */}
          <button
            type="button"
            onClick={() => updateHabit({ caloriesDone: !habit.caloriesDone })}
            className={`text-left rounded-xl p-3.5 border transition ${
              habit.caloriesDone
                ? 'bg-emerald-500/10 border-emerald-500/40'
                : 'bg-slate-950 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-slate-200">
                Kalori Bandı (2100–2200)
              </span>
              <CheckCircle2
                className={`w-5 h-5 ${habit.caloriesDone ? 'text-emerald-400' : 'text-slate-700'}`}
              />
            </div>
            <p className="text-xs text-slate-400">
              {habit.caloriesDone ? 'Kontrollü kalori açığı tutturuldu!' : 'Aşırı açık yapmadan istikrarlı yağ yakımı.'}
            </p>
          </button>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-white">Kilo Değişim Grafiği (12 Hafta)</h3>
              <p className="text-xs text-slate-400">Haftalık sabah aç ortalaması (kg)</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="text-xs text-emerald-400 hover:underline"
            >
              Ölçüm Ekle
            </button>
          </div>
          <MiniChart
            points={weightPoints}
            color="#10b981"
            unit=" kg"
            emptyText="Gelişim sekmesinden Hafta 1 kilonuzu girdiğinizde trend grafiği burada belirecek."
          />
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-white">Bel Çevresi Trendi (cm)</h3>
              <p className="text-xs text-slate-400">Yağ kaybının tartıdan daha güvenilir göstergesi</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="text-xs text-cyan-400 hover:underline"
            >
              Ölçüm Ekle
            </button>
          </div>
          <MiniChart
            points={waistPoints}
            color="#06b6d4"
            unit=" cm"
            emptyText="Göbek deliği hizasından haftalık bel çevrenizi kaydederek incelmeyi izleyin."
          />
        </div>
      </div>

      {/* 7-Day Schedule Quick Grid */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <h3 className="text-base font-bold text-white mb-3">Haftalık Antrenman Takvimi (Hafta {week})</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5">
          {WEEKLY_DAYS.map((day) => {
            const isToday = day.key === todayPlan.key;
            const done = Boolean(data.workouts?.[`w${week}_${day.key}`]?.completed);
            return (
              <button
                key={day.key}
                type="button"
                onClick={() => onGoToDay(day.key)}
                className={`text-left rounded-xl p-3 border transition flex flex-col justify-between ${
                  isToday
                    ? 'bg-emerald-500/10 border-emerald-500/50'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-bold ${isToday ? 'text-emerald-400' : 'text-slate-400'}`}>
                      {day.name}
                    </span>
                    {done && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                  </div>
                  <div className="text-xs font-bold text-white mt-1.5 leading-snug">{day.title}</div>
                </div>
                <div className="text-[11px] text-slate-500 mt-2">
                  {day.cardioPlan.durationByPhase[phase.id]} dk kardiyo
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
