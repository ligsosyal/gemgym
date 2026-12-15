import React, { useMemo, useState } from 'react';
import { TrendingUp, ShieldAlert, Dumbbell, Sparkles } from 'lucide-react';
import { WEEKLY_DAYS, PROGRESSION_24KG_TIPS, DOMS_VS_INJURY } from '../data/programData';
import MiniChart from './MiniChart';

export default function ProgressTab({ data, persistData }) {
  const allExercises = useMemo(() => {
    const map = new Map();
    WEEKLY_DAYS.forEach((d) => {
      d.exercises.forEach((ex) => {
        if (!map.has(ex.id)) map.set(ex.id, ex);
      });
    });
    return Array.from(map.values());
  }, []);

  const [selectedExId, setSelectedExId] = useState(allExercises[0]?.id || 'dumbbell_floor_press');

  const updateMetric = (weekNum, field, value) => {
    const key = `w${weekNum}`;
    persistData((prev) => ({
      ...prev,
      weeklyMetrics: {
        ...prev.weeklyMetrics,
        [key]: {
          ...(prev.weeklyMetrics?.[key] || {}),
          [field]: value,
        },
      },
    }));
  };

  // Seçili hareket için haftalık tahmini 1RM (Epley) grafiği
  const strengthPoints = useMemo(() => {
    const pts = [];
    for (let w = 1; w <= 12; w++) {
      let bestE1rm = 0;
      WEEKLY_DAYS.forEach((d) => {
        const sets = data.workouts?.[`w${w}_${d.key}`]?.exercises?.[selectedExId] || [];
        sets.forEach((s) => {
          const weight = Number(s.weight) || 0;
          const reps = Number(s.reps) || 0;
          if (weight > 0 && reps > 0) {
            const e1rm = weight * (1 + reps / 30);
            if (e1rm > bestE1rm) bestE1rm = e1rm;
          }
        });
      });
      if (bestE1rm > 0) {
        pts.push({ label: `H${w}`, value: Number(bestE1rm.toFixed(1)) });
      }
    }
    return pts;
  }, [data.workouts, selectedExId]);

  // Kalori Kalibrasyon Asistanı (Son 2–3 haftalık kilo trendine göre)
  const calibrationAdvice = useMemo(() => {
    const entries = [];
    for (let w = 1; w <= 12; w++) {
      const m = data.weeklyMetrics?.[`w${w}`];
      if (m?.weight) entries.push({ w, weight: Number(m.weight), waist: m.waist ? Number(m.waist) : null });
    }
    if (entries.length < 3) {
      return {
        tone: 'neutral',
        title: 'Kalibrasyon Aşamasında (En az 3 hafta veri gerekli)',
        text: 'İlk 2 hafta kreatin ve kas glikojeni kaynaklı su tutulumu tartıyı etkiler. 3. ve 4. haftaların ortalamasını girdikten sonra otomatik kalori değerlendirmesi aktif olacak.',
      };
    }
    const prev = entries[entries.length - 2];
    const curr = entries[entries.length - 1];
    const delta = curr.weight - prev.weight;
    const waistDelta = prev.waist && curr.waist ? curr.waist - prev.waist : 0;

    if (delta <= -1.0) {
      return {
        tone: 'warn',
        title: 'Hızlı Kilo Kaybı Tespit Edildi (Haftada >1 kg)',
        text: `Son haftada ${Math.abs(delta).toFixed(1)} kg düştünüz. Kas kaybı riskini önlemek için günlük kaloriyi +150 kcal (yaklaşık 35–40 g karbonhidrat) artırmanız önerilir.`,
      };
    }
    if (delta <= -0.25 || waistDelta < 0) {
      return {
        tone: 'good',
        title: 'İdeal Rekompozisyon Hızı!',
        text: 'Kilo ve/veya bel çevresi hedef aralıkta (-0,3 ile -0,6 kg/hafta) ilerliyor. Mevcut 2.100–2.200 kcal ve ~170 g protein planını aynen koruyun.',
      };
    }
    return {
      tone: 'adjust',
      title: 'Duraklama Sinyali',
      text: 'Son iki haftada kilo ve bel çevresinde düşüş görünmüyor. Tartım ve porsiyon doğruluğundan eminseniz günlük 150 kcal azaltabilir veya haftalık yürüyüşe +30 dk ekleyebilirsiniz.',
    };
  }, [data.weeklyMetrics]);

  return (
    <div className="space-y-6">
      {/* Calibration Verdict */}
      <div
        className={`rounded-2xl p-5 border ${
          calibrationAdvice.tone === 'good'
            ? 'bg-emerald-500/10 border-emerald-500/30'
            : calibrationAdvice.tone === 'warn'
            ? 'bg-amber-500/10 border-amber-500/30'
            : calibrationAdvice.tone === 'adjust'
            ? 'bg-cyan-500/10 border-cyan-500/30'
            : 'bg-slate-900 border-slate-800'
        }`}
      >
        <div className="flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-bold text-white">{calibrationAdvice.title}</h3>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">{calibrationAdvice.text}</p>
          </div>
        </div>
      </div>

      {/* Strength Progression Chart */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="text-base font-bold text-white">Kuvvet İlerleme Grafiği (Tahmini 1RM — Tek El / Ağırlık)</h3>
              <p className="text-xs text-slate-400">Antrenman sekmesinde ağırlık ve tekrar girdikçe otomatik hesaplanır</p>
            </div>
          </div>
          <select
            value={selectedExId}
            onChange={(e) => setSelectedExId(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-emerald-500"
          >
            {allExercises.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.nameTr} ({ex.nameEn})
              </option>
            ))}
          </select>
        </div>

        <MiniChart
          points={strengthPoints}
          color="#f59e0b"
          unit=" kg"
          emptyText="Bu egzersiz için henüz ağırlık kaydı yok. Antrenman sekmesinden ağırlık ve tekrar girdikçe kuvvet eğriniz oluşacak."
        />
      </div>

      {/* 12-Week Editable Master Progress Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <div className="mb-4">
          <h3 className="text-base font-bold text-white">12 Haftalık Gelişim Takip Tablosu</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Her hafta sabah aç kilo ortalamanızı, göbek deliği hizasından bel çevrenizi ve toparlanma skorunuzu girin. Otomatik kaydedilir.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[760px]">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2.5 pr-2">Hafta</th>
                <th className="py-2.5 pr-2">Kilo Ort. (kg)</th>
                <th className="py-2.5 pr-2">Bel (cm)</th>
                <th className="py-2.5 pr-2">Kardiyo (Oto dk)</th>
                <th className="py-2.5 pr-2">Uyku (saat)</th>
                <th className="py-2.5 pr-2">Enerji (1–10)</th>
                <th className="py-2.5 pr-2">Diyet Uyumu (%)</th>
                <th className="py-2.5">Haftalık Not</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {Array.from({ length: 12 }, (_, idx) => {
                const w = idx + 1;
                const m = data.weeklyMetrics?.[`w${w}`] || {};
                const autoCardio = (data.cardioLogs || [])
                  .filter((c) => Number(c.week) === w)
                  .reduce((sum, c) => sum + (Number(c.duration) || 0), 0);
                const isCurrent = w === (data.currentWeek || 1);

                return (
                  <tr key={w} className={isCurrent ? 'bg-emerald-500/5' : ''}>
                    <td className="py-2 pr-2 font-bold text-white whitespace-nowrap">
                      Hafta {w} {isCurrent && <span className="text-emerald-400">•</span>}
                    </td>
                    <td className="py-2 pr-2">
                      <input
                        type="number"
                        step="0.1"
                        placeholder="87.0"
                        value={m.weight || ''}
                        onChange={(e) => updateMetric(w, 'weight', e.target.value)}
                        className="w-20 bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-lg px-2 py-1.5 text-white outline-none"
                      />
                    </td>
                    <td className="py-2 pr-2">
                      <input
                        type="number"
                        step="0.5"
                        placeholder="cm"
                        value={m.waist || ''}
                        onChange={(e) => updateMetric(w, 'waist', e.target.value)}
                        className="w-20 bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg px-2 py-1.5 text-white outline-none"
                      />
                    </td>
                    <td className="py-2 pr-2 font-semibold text-cyan-400">
                      {autoCardio > 0 ? `${autoCardio} dk` : '—'}
                    </td>
                    <td className="py-2 pr-2">
                      <input
                        type="number"
                        step="0.5"
                        placeholder="7.5"
                        value={m.sleep || ''}
                        onChange={(e) => updateMetric(w, 'sleep', e.target.value)}
                        className="w-16 bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-lg px-2 py-1.5 text-white outline-none"
                      />
                    </td>
                    <td className="py-2 pr-2">
                      <input
                        type="number"
                        min="1"
                        max="10"
                        placeholder="8"
                        value={m.energy || ''}
                        onChange={(e) => updateMetric(w, 'energy', e.target.value)}
                        className="w-16 bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-lg px-2 py-1.5 text-white outline-none"
                      />
                    </td>
                    <td className="py-2 pr-2">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        placeholder="90"
                        value={m.dietCompliance || ''}
                        onChange={(e) => updateMetric(w, 'dietCompliance', e.target.value)}
                        className="w-16 bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-lg px-2 py-1.5 text-white outline-none"
                      />
                    </td>
                    <td className="py-2">
                      <input
                        type="text"
                        placeholder="Not ekle..."
                        value={m.notes || ''}
                        onChange={(e) => updateMetric(w, 'notes', e.target.value)}
                        className="w-full min-w-[140px] bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-lg px-2.5 py-1.5 text-white outline-none"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 24 kg Limit & DOMS vs Injury Guides */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-amber-400">
            <Dumbbell className="w-5 h-5" />
            <h3 className="text-base font-bold text-white">24 kg Dumbbell Sınırını Aşma Yöntemleri</h3>
          </div>
          <div className="space-y-2.5">
            {PROGRESSION_24KG_TIPS.map((tip, i) => (
              <div key={i} className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                <div className="text-xs font-bold text-emerald-300">{tip.title}</div>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{tip.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-rose-400">
            <ShieldAlert className="w-5 h-5" />
            <h3 className="text-base font-bold text-white">Normal Kas Ağrısı (DOMS) vs. Sakatlık Sinyali</h3>
          </div>
          <div className="space-y-2.5">
            {DOMS_VS_INJURY.map((row, i) => (
              <div key={i} className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs space-y-1.5">
                <div className="font-bold text-slate-200">{row.aspect}</div>
                <div className="text-emerald-300"><strong>DOMS:</strong> {row.doms}</div>
                <div className="text-rose-300"><strong>Sakatlık:</strong> {row.injury}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
