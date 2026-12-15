import React, { useState } from 'react';
import { Footprints, HeartPulse, Plus, Trash2, Info, CheckCircle2 } from 'lucide-react';
import { WEEKLY_DAYS, getPhaseForWeek } from '../data/programData';
import { getTodayKey } from '../hooks/useUserData';

const CARDIO_TYPES = [
  'Zone 2 Tempolu Yürüyüş',
  'Zone 2 Eğimli Yürüyüş (%4–5)',
  'Hafif Düz Toparlanma Yürüyüşü',
  'Yürüyüş / Koşu İntervali',
  'Hafif Koşu (Jogging)',
  'Aktif Dinlenme Yürüyüşü',
];

export default function CardioTab({ data, persistData }) {
  const week = data.currentWeek || 1;
  const phase = getPhaseForWeek(week);
  const [age, setAge] = useState(data.age || 40);

  const [form, setForm] = useState({
    date: getTodayKey(),
    type: CARDIO_TYPES[0],
    duration: 25,
    speed: 5.4,
    incline: 2,
    rpe: 3.5,
    notes: '',
  });

  // Tanaka formülü: 208 - 0.7 * yaş
  const maxHr = Math.round(208 - 0.7 * Number(age || 40));
  const zone2Min = Math.round(maxHr * 0.6);
  const zone2Max = Math.round(maxHr * 0.7);

  const logs = data.cardioLogs || [];
  const weekLogs = logs.filter((l) => Number(l.week) === Number(week));
  const weekMinutes = weekLogs.reduce((acc, l) => acc + (Number(l.duration) || 0), 0);
  const pct = Math.min(100, Math.round((weekMinutes / phase.cardioWeeklyTarget) * 100));

  const handleAddLog = (e) => {
    e.preventDefault();
    if (!form.duration || Number(form.duration) <= 0) return;
    const newEntry = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      week,
      date: form.date,
      type: form.type,
      duration: Number(form.duration),
      speed: Number(form.speed),
      incline: Number(form.incline),
      rpe: Number(form.rpe),
      notes: form.notes.trim(),
    };
    persistData((prev) => ({
      ...prev,
      cardioLogs: [newEntry, ...(prev.cardioLogs || [])],
    }));
    setForm((f) => ({ ...f, notes: '' }));
  };

  const handleDeleteLog = (id) => {
    persistData((prev) => ({
      ...prev,
      cardioLogs: (prev.cardioLogs || []).filter((l) => l.id !== id),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header & Weekly Target */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-cyan-400 mb-1">
              Yürüme Bandı Protokolü (Maks 12 km/s • Maks %5 Eğim)
            </div>
            <h2 className="text-xl font-extrabold text-white">
              Hafta {week} Kardiyo Hedefi: {weekMinutes} / {phase.cardioWeeklyTarget} dk
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Ağırlık günlerinde kardiyoyu daima ağırlık sonrası (veya en az 6 saat farklı dilimde) yapın.
            </p>
          </div>
          <div className="text-right">
            <span className="text-2xl font-extrabold text-emerald-400">%{pct}</span>
            <div className="text-xs text-slate-500">Haftalık tamamlama</div>
          </div>
        </div>
        <div className="h-2.5 bg-slate-950 rounded-full overflow-hidden mt-4 border border-slate-800">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Zone 2 Calculator & Talk Test */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HeartPulse className="w-5 h-5 text-rose-400" />
              <h3 className="text-base font-bold text-white">Zone 2 Yoğunluk & Konuşma Testi</h3>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <label className="text-slate-400">Yaşınız:</label>
              <input
                type="number"
                min="18"
                max="80"
                value={age}
                onChange={(e) => {
                  setAge(e.target.value);
                  persistData((prev) => ({ ...prev, age: Number(e.target.value) || 40 }));
                }}
                className="w-16 bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-white text-center"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
              <div className="text-[10px] uppercase text-slate-500 font-semibold">Tahmini Maks Nabız</div>
              <div className="text-lg font-extrabold text-white mt-0.5">{maxHr} bpm</div>
            </div>
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3">
              <div className="text-[10px] uppercase text-emerald-300 font-semibold">Zone 2 Bandı</div>
              <div className="text-lg font-extrabold text-emerald-400 mt-0.5">
                {zone2Min}–{zone2Max}
              </div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
              <div className="text-[10px] uppercase text-slate-500 font-semibold">Algılanan Efor</div>
              <div className="text-lg font-extrabold text-cyan-400 mt-0.5">RPE 3–4</div>
            </div>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-3.5 text-xs text-slate-300 space-y-1.5 leading-relaxed">
            <div className="font-semibold text-white flex items-center gap-1.5">
              <Info className="w-4 h-4 text-cyan-400" /> Sabit Hıza Değil, Konuşma Testine Odaklanın
            </div>
            <p>
              • <strong>Doğru Zone 2:</strong> Tam ve kesintisiz bir cümle kurabiliyorsunuz ama şarkı söylemekte zorlanıyorsunuz.
            </p>
            <p>
              • <strong>Çok Hızlı (Zone 3–4):</strong> Cümleyi nefes nefese bölüyorsanız hızı 0,3–0,5 km/s azaltın.
            </p>
            <p>
              • <strong>Hacim Artışı Kuralı:</strong> Önce hızı değil süreyi (+5 dk) ve eğimi (%1 artışlarla) yükseltin.
            </p>
          </div>
        </div>

        {/* Log New Cardio Session */}
        <form onSubmit={handleAddLog} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3.5">
          <div className="flex items-center gap-2">
            <Footprints className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-bold text-white">Kardiyo Seansı Kaydet</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Tarih</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Kardiyo Türü</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              >
                {CARDIO_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Süre (dk)</label>
              <input
                type="number"
                min="5"
                max="120"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Hız (km/s)</label>
              <input
                type="number"
                step="0.1"
                min="2"
                max="12"
                value={form.speed}
                onChange={(e) => setForm({ ...form, speed: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Eğim (%)</label>
              <input
                type="number"
                step="0.5"
                min="0"
                max="5"
                value={form.incline}
                onChange={(e) => setForm({ ...form, incline: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">RPE (1–10)</label>
              <input
                type="number"
                step="0.5"
                min="1"
                max="10"
                value={form.rpe}
                onChange={(e) => setForm({ ...form, rpe: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          <input
            type="text"
            placeholder="Kısa not (ör. Konuşma testi rahattı, %5 eğimde bacak iyi hissetti)"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
          />

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm py-2.5 rounded-xl transition"
          >
            <Plus className="w-4 h-4" />
            <span>Hafta {week} Kardiyosuna Ekle</span>
          </button>
        </form>
      </div>

      {/* 7-Day Treadmill Blueprint */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 overflow-x-auto">
        <h3 className="text-base font-bold text-white mb-3">
          7 Günlük Yürüme Bandı Programı ({phase.shortName})
        </h3>
        <table className="w-full text-left text-xs min-w-[640px]">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="py-2.5 pr-3">Gün</th>
              <th className="py-2.5 pr-3">Kardiyo Türü</th>
              <th className="py-2.5 pr-3">Süre ({phase.shortName})</th>
              <th className="py-2.5 pr-3">Hız Aralığı</th>
              <th className="py-2.5">Eğim</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {WEEKLY_DAYS.map((d) => (
              <tr key={d.key} className="hover:bg-slate-950/50">
                <td className="py-2.5 pr-3 font-bold text-white">{d.name}</td>
                <td className="py-2.5 pr-3 text-slate-200">{d.cardioPlan.type}</td>
                <td className="py-2.5 pr-3 font-bold text-emerald-400">
                  {d.cardioPlan.durationByPhase[phase.id]} dk
                </td>
                <td className="py-2.5 pr-3 text-slate-300">{d.cardioPlan.speed}</td>
                <td className="py-2.5 text-cyan-300 font-semibold">{d.cardioPlan.incline}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Logged Sessions History */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <h3 className="text-base font-bold text-white mb-3">
          Kaydedilen Kardiyo Geçmişi ({logs.length} seans)
        </h3>
        {logs.length === 0 ? (
          <p className="text-xs text-slate-500">Henüz kardiyo kaydı eklenmedi. Yukarıdaki formdan ilk yürüyüşünüzü kaydedin.</p>
        ) : (
          <div className="space-y-2.5">
            {logs.slice(0, 20).map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between gap-3 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="text-sm font-bold text-white">{log.type}</span>
                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-emerald-300 font-semibold">
                      Hafta {log.week}
                    </span>
                    <span className="text-xs text-slate-500">{log.date}</span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    <strong>{log.duration} dk</strong> • {log.speed} km/s • Eğim %{log.incline} • RPE {log.rpe}
                    {log.notes ? ` — ${log.notes}` : ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteLog(log.id)}
                  className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition shrink-0"
                  title="Sil"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
