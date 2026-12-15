import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Info,
  TrendingUp,
  Flame,
  Footprints,
  ChevronDown,
  ChevronUp,
  Award,
} from 'lucide-react';
import {
  WEEKLY_DAYS,
  WARMUP_PROTOCOLS,
  COOLDOWN_STEPS,
  getPhaseForWeek,
} from '../data/programData';
import ExerciseGif from './ExerciseGif';
import ExerciseModal from './ExerciseModal';

export default function WorkoutTab({
  data,
  persistData,
  selectedDayKey,
  onSelectDayKey,
  onStartTimer,
  onGoCardio,
}) {
  const week = data.currentWeek || 1;
  const phase = getPhaseForWeek(week);
  const day = WEEKLY_DAYS.find((d) => d.key === selectedDayKey) || WEEKLY_DAYS[0];
  const [modalExercise, setModalExercise] = useState(null);
  const [showWarmup, setShowWarmup] = useState(false);
  const [deloadMode, setDeloadMode] = useState(false);

  const workoutKey = `w${week}_${day.key}`;
  const prevWorkoutKey = week > 1 ? `w${week - 1}_${day.key}` : null;
  const savedDay = data.workouts?.[workoutKey] || { completed: false, exercises: {} };
  const prevDay = prevWorkoutKey ? data.workouts?.[prevWorkoutKey] : null;

  const getTargetSets = (ex) => {
    if (deloadMode) return 2;
    if (day.key === 'sat') return 3;
    return ex.isCompound ? phase.compoundSets : phase.isolationSets;
  };

  const getSetsForExercise = (ex) => {
    const targetSets = getTargetSets(ex);
    const existing = savedDay.exercises?.[ex.id] || [];
    const result = [];
    for (let i = 0; i < targetSets; i++) {
      result.push(
        existing[i] || {
          weight: '',
          reps: '',
          rir: phase.id === 1 ? '3' : phase.id === 2 ? '2' : '2',
          done: false,
        }
      );
    }
    return result;
  };

  const updateSetField = (exId, setIdx, field, value, ex) => {
    const currentSets = getSetsForExercise(ex).map((s, idx) =>
      idx === setIdx ? { ...s, [field]: value } : s
    );

    persistData((prev) => {
      const prevW = prev.workouts?.[workoutKey] || { completed: false, exercises: {} };
      return {
        ...prev,
        workouts: {
          ...prev.workouts,
          [workoutKey]: {
            ...prevW,
            updatedAt: new Date().toISOString(),
            exercises: {
              ...prevW.exercises,
              [exId]: currentSets,
            },
          },
        },
      };
    });
  };

  const toggleDayCompleted = () => {
    persistData((prev) => {
      const prevW = prev.workouts?.[workoutKey] || { completed: false, exercises: {} };
      return {
        ...prev,
        workouts: {
          ...prev.workouts,
          [workoutKey]: {
            ...prevW,
            completed: !prevW.completed,
            updatedAt: new Date().toISOString(),
          },
        },
      };
    });
  };

  // Double Progression Akıllı Öneri Motoru
  const getProgressionHint = (ex, prevSets) => {
    if (!prevSets || prevSets.length === 0) return null;
    const valid = prevSets.filter((s) => Number(s.reps) > 0);
    if (valid.length === 0) return null;

    const allHitMax = valid.every((s) => Number(s.reps) >= ex.repMax);
    const maxWeight = Math.max(...valid.map((s) => Number(s.weight) || 0));
    const summary = valid
      .map((s) => `${s.weight ? `${s.weight}kg×` : ''}${s.reps}`)
      .join(', ');

    if (maxWeight >= 24 && allHitMax && !ex.isBodyweight) {
      return {
        type: 'limit',
        prevText: `Geçen hafta (H${week - 1}): ${summary}`,
        tip: '24 kg sınırına ulaştın! Tek taraflı varyasyona geç veya 4 sn indirme + 2 sn duraklama uygula.',
      };
    }
    if (allHitMax) {
      return {
        type: 'upgrade',
        prevText: `Geçen hafta (H${week - 1}): ${summary}`,
        tip: ex.isBodyweight
          ? 'Üst tekrara ulaştın! Zor varyasyona (Deficit/Decline veya ağırlıklı) geçebilirsin.'
          : 'Tüm setlerde üst sınıra ulaştın! Bu hafta ağırlığı el başı +1–2 kg artır.',
      };
    }
    return {
      type: 'normal',
      prevText: `Geçen hafta (H${week - 1}): ${summary}`,
      tip: 'Aynı ağırlıkla geçen haftaya göre toplamda +1–2 temiz tekrar daha çıkarmaya odaklan.',
    };
  };

  const warmupSteps = WARMUP_PROTOCOLS[day.warmupType] || WARMUP_PROTOCOLS.upper;
  const cardioMin = day.cardioPlan.durationByPhase[phase.id];

  return (
    <div className="space-y-5">
      {/* 7-Day Selector Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {WEEKLY_DAYS.map((d) => {
          const active = d.key === day.key;
          const isDone = Boolean(data.workouts?.[`w${week}_${d.key}`]?.completed);
          return (
            <button
              key={d.key}
              type="button"
              onClick={() => onSelectDayKey(d.key)}
              className={`px-3.5 py-2.5 rounded-xl border text-left transition shrink-0 min-w-[92px] ${
                active
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg shadow-emerald-500/20'
                  : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className={`text-xs font-extrabold ${active ? 'text-slate-950' : 'text-slate-400'}`}>
                  {d.shortLabel}
                </span>
                {isDone && (
                  <CheckCircle2
                    className={`w-3.5 h-3.5 ${active ? 'text-slate-950' : 'text-emerald-400'}`}
                  />
                )}
              </div>
              <div className={`text-xs font-bold mt-0.5 truncate ${active ? 'text-slate-950' : 'text-white'}`}>
                {d.title}
              </div>
            </button>
          );
        })}
      </div>

      {/* Day Header Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                Hafta {week} • {day.name}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                {day.duration}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                {deloadMode ? 'Deload Modu (RIR 4)' : phase.targetRir}
              </span>
            </div>
            <h2 className="text-xl font-extrabold text-white">{day.title} — {day.subtitle}</h2>
            <p className="text-xs text-slate-400 mt-1">Toparlanma: {day.recoveryNote}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {day.exercises.length > 0 && (
              <button
                type="button"
                onClick={() => setDeloadMode((v) => !v)}
                className={`px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                  deloadMode
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {deloadMode ? 'Deload Aktif (2 Set)' : 'Mini-Deload Modu'}
              </button>
            )}
            <button
              type="button"
              onClick={toggleDayCompleted}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                savedDay.completed
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 text-white'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{savedDay.completed ? 'Antrenman Tamamlandı' : 'Günü Tamamlandı İşaretle'}</span>
            </button>
          </div>
        </div>

        {/* Collapsible Warmup */}
        <div className="mt-4 pt-4 border-t border-slate-800">
          <button
            type="button"
            onClick={() => setShowWarmup((v) => !v)}
            className="w-full flex items-center justify-between text-xs font-semibold text-amber-300 hover:text-amber-200"
          >
            <span className="flex items-center gap-2">
              <Flame className="w-4 h-4" />
              {day.exercises.length > 0
                ? '7 Dakikalık Dinamik Isınma Protokolü (Başlamadan Önce)'
                : 'Mobilite ve Esneme Akışı (10–15 dk)'}
            </span>
            {showWarmup ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {showWarmup && (
            <ul className="mt-3 space-y-1.5 text-xs text-slate-300 pl-2">
              {warmupSteps.map((step, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-emerald-400 font-bold">{i + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Exercises List */}
      {day.exercises.length > 0 ? (
        <div className="space-y-4">
          {day.exercises.map((ex, exIndex) => {
            const targetSets = getTargetSets(ex);
            const sets = getSetsForExercise(ex);
            const prevSets = prevDay?.exercises?.[ex.id];
            const progHint = getProgressionHint(ex, prevSets);
            const doneSetsCount = sets.filter((s) => s.done).length;

            return (
              <div
                key={ex.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 transition hover:border-slate-700/80"
              >
                {/* Exercise Top Row with Inline Animated GIF */}
                <div className="flex items-start gap-3.5">
                  <ExerciseGif
                    exercise={ex}
                    size="sm"
                    onClick={() => setModalExercise(ex)}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-bold text-slate-500">#{exIndex + 1}</span>
                          <h3 className="text-base font-bold text-white leading-snug">
                            {ex.nameTr}
                          </h3>
                          {doneSetsCount === targetSets && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                              Tamam
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-emerald-400 font-medium">{ex.nameEn}</p>
                        <p className="text-xs text-slate-400 mt-1">
                          {ex.primaryMuscle} • Tempo: <span className="text-slate-200 font-medium">{ex.tempo}</span>
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onStartTimer(ex.restSec, ex.nameTr)}
                          title={`${ex.restSec} sn dinlenme sayacı`}
                          className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-cyan-400 transition"
                        >
                          <Clock className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setModalExercise(ex)}
                          className="px-2.5 py-2 rounded-xl bg-slate-950 hover:bg-emerald-500/15 border border-slate-800 hover:border-emerald-500/40 text-xs font-semibold text-emerald-300 flex items-center gap-1 transition"
                        >
                          <Info className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">GIF & Form</span>
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 mt-2 text-[11px] text-slate-400">
                      <span className="bg-slate-950 px-2 py-0.5 rounded-md border border-slate-800 text-slate-200 font-semibold">
                        Hedef: {targetSets} × {ex.repMin}–{ex.repMax} {ex.repNote || 'tekrar'}
                      </span>
                      <span className="bg-slate-950 px-2 py-0.5 rounded-md border border-slate-800">
                        Dinlenme: {ex.restSec} sn
                      </span>
                      <span className="text-slate-500">{ex.startWeightHint}</span>
                    </div>
                  </div>
                </div>

                {/* Progression Hint Banner */}
                {progHint && (
                  <div
                    className={`mt-3.5 rounded-xl px-3.5 py-2.5 text-xs flex items-start gap-2 border ${
                      progHint.type === 'upgrade'
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                        : progHint.type === 'limit'
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                        : 'bg-slate-950 border-slate-800 text-slate-300'
                    }`}
                  >
                    <TrendingUp className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold">{progHint.prevText}</span> — {progHint.tip}
                    </div>
                  </div>
                )}

                {/* Interactive Set Logger Table */}
                <div className="mt-4 overflow-x-auto">
                  <div className="grid grid-cols-12 gap-2 text-[10px] uppercase tracking-wider font-semibold text-slate-500 px-1 mb-1.5 min-w-[300px]">
                    <div className="col-span-2">Set</div>
                    <div className="col-span-4">{ex.isBodyweight ? 'Ek Ağırlık (kg)' : 'Ağırlık (kg/el)'}</div>
                    <div className="col-span-3">{ex.isTimed ? 'Süre (sn)' : 'Tekrar'}</div>
                    <div className="col-span-2">RIR</div>
                    <div className="col-span-1 text-center">✓</div>
                  </div>
                  <div className="space-y-2 min-w-[300px]">
                    {sets.map((s, sIdx) => (
                      <div
                        key={sIdx}
                        className={`grid grid-cols-12 gap-2 items-center rounded-xl p-1.5 border transition ${
                          s.done
                            ? 'bg-emerald-500/10 border-emerald-500/30'
                            : 'bg-slate-950/70 border-slate-800/90'
                        }`}
                      >
                        <div className="col-span-2 text-xs font-bold text-slate-300 pl-2">
                          Set {sIdx + 1}
                        </div>
                        <div className="col-span-4">
                          <input
                            type="number"
                            step="0.5"
                            min="0"
                            max="48"
                            placeholder={ex.isBodyweight ? '0' : 'kg'}
                            value={s.weight}
                            onChange={(e) => updateSetField(ex.id, sIdx, 'weight', e.target.value, ex)}
                            className="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500 rounded-lg px-2.5 py-1.5 text-sm text-white outline-none"
                          />
                        </div>
                        <div className="col-span-3">
                          <input
                            type="number"
                            min="0"
                            placeholder={`${ex.repMin}-${ex.repMax}`}
                            value={s.reps}
                            onChange={(e) => updateSetField(ex.id, sIdx, 'reps', e.target.value, ex)}
                            className="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500 rounded-lg px-2.5 py-1.5 text-sm text-white outline-none"
                          />
                        </div>
                        <div className="col-span-2">
                          <input
                            type="number"
                            min="0"
                            max="5"
                            placeholder="2"
                            value={s.rir}
                            onChange={(e) => updateSetField(ex.id, sIdx, 'rir', e.target.value, ex)}
                            className="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500 rounded-lg px-2 py-1.5 text-sm text-white outline-none text-center"
                          />
                        </div>
                        <div className="col-span-1 flex justify-center">
                          <button
                            type="button"
                            onClick={() => {
                              const nextDone = !s.done;
                              updateSetField(ex.id, sIdx, 'done', nextDone, ex);
                              if (nextDone) onStartTimer(ex.restSec, ex.nameTr);
                            }}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center transition ${
                              s.done
                                ? 'bg-emerald-500 text-slate-950'
                                : 'bg-slate-800 hover:bg-slate-700 text-slate-400'
                            }`}
                            title="Seti tamamla ve dinlenme sayacını başlat"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center space-y-3">
          <Award className="w-10 h-10 text-emerald-400 mx-auto" />
          <h3 className="text-lg font-bold text-white">Bugün Direnç Antrenmanı Yok — Aktif Toparlanma Günü</h3>
          <p className="text-sm text-slate-400 max-w-lg mx-auto">
            Kaslar antrenmanda uyarılır, dinlenirken büyür. Bugün aşağıdaki yürüme bandı kardiyosunu ve 10–15 dakikalık mobilite/esneme akışını uygulayarak bir sonraki ağır seansa taze çıkın.
          </p>
        </div>
      )}

      {/* Day's Cardio & Cooldown Card */}
      <div className="bg-gradient-to-r from-slate-900 to-cyan-950/30 border border-cyan-500/25 rounded-2xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider">
              <Footprints className="w-4 h-4" /> Günün Yürüme Bandı Planı
            </div>
            <h3 className="text-base font-bold text-white">
              {day.cardioPlan.type} — {cardioMin} dakika
            </h3>
            <p className="text-xs text-slate-300">
              <strong>Zamanlama:</strong> {day.cardioPlan.timing} • <strong>Hız:</strong> {day.cardioPlan.speed} • <strong>Eğim:</strong> {day.cardioPlan.incline}
            </p>
            <p className="text-xs text-slate-400">{day.cardioPlan.rpe}</p>
          </div>
          <button
            type="button"
            onClick={onGoCardio}
            className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition shrink-0"
          >
            Kardiyoyu Kaydet →
          </button>
        </div>

        <div className="mt-4 pt-3.5 border-t border-slate-800/80">
          <div className="text-xs font-semibold text-slate-300 mb-1.5">5 Dakikalık Soğuma Protokolü:</div>
          <ul className="space-y-1 text-xs text-slate-400">
            {COOLDOWN_STEPS.map((c, idx) => (
              <li key={idx}>• {c}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Exercise Detail & Large GIF Modal */}
      <ExerciseModal
        exercise={modalExercise}
        targetSets={modalExercise ? getTargetSets(modalExercise) : 3}
        targetRir={deloadMode ? 'RIR 4 (Deload)' : phase.targetRir}
        onClose={() => setModalExercise(null)}
        onStartTimer={onStartTimer}
      />
    </div>
  );
}
