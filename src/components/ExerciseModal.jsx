import React from 'react';
import { X, Wind, AlertTriangle, CheckCircle2, Clock, Target, ExternalLink } from 'lucide-react';
import ExerciseGif from './ExerciseGif';

export default function ExerciseModal({ exercise, targetSets, targetRir, onClose, onStartTimer }) {
  if (!exercise) return null;

  const exrxSearch = `https://www.google.com/search?q=${encodeURIComponent(
    `site:exrx.net OR site:musclewiki.com "${exercise.referenceQuery || exercise.nameEn}"`
  )}`;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-20 bg-slate-900/95 backdrop-blur border-b border-slate-800 px-5 py-4 flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-white leading-snug">{exercise.nameTr}</h3>
            <p className="text-xs text-emerald-400 font-medium mt-0.5">{exercise.nameEn}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Large Animated GIF */}
          <ExerciseGif exercise={exercise} size="lg" showControls={true} />

          {/* Quick Specs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
              <div className="text-[10px] uppercase text-slate-500 font-semibold">Hedef Set × Tekrar</div>
              <div className="text-sm font-bold text-white mt-0.5">
                {targetSets} × {exercise.repMin}–{exercise.repMax}
              </div>
              {exercise.repNote && <div className="text-[10px] text-slate-400">{exercise.repNote}</div>}
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
              <div className="text-[10px] uppercase text-slate-500 font-semibold">Tempo</div>
              <div className="text-sm font-bold text-cyan-400 mt-0.5">{exercise.tempo}</div>
              <div className="text-[10px] text-slate-400">İn-Bekle-Kaldır</div>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
              <div className="text-[10px] uppercase text-slate-500 font-semibold">Dinlenme</div>
              <div className="text-sm font-bold text-white mt-0.5">{exercise.restSec} sn</div>
              <button
                type="button"
                onClick={() => { onStartTimer(exercise.restSec, exercise.nameTr); onClose(); }}
                className="text-[10px] text-emerald-400 hover:underline font-medium flex items-center gap-1 mt-0.5"
              >
                <Clock className="w-3 h-3" /> Sayacı başlat
              </button>
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5">
              <div className="text-[10px] uppercase text-slate-500 font-semibold">Zorluk</div>
              <div className="text-sm font-bold text-amber-400 mt-0.5">{targetRir.split(' ')[0]} {targetRir.split(' ')[1]}</div>
              <div className="text-[10px] text-slate-400">Cepteki tekrar</div>
            </div>
          </div>

          {/* Muscles */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-3.5 text-xs space-y-1.5">
            <div className="flex items-center gap-2 text-slate-200">
              <Target className="w-4 h-4 text-emerald-400 shrink-0" />
              <span><strong className="text-white">Ana Kas:</strong> {exercise.primaryMuscle}</span>
            </div>
            <div className="text-slate-400 pl-6">
              <strong className="text-slate-300">Yardımcı Kaslar:</strong> {exercise.secondaryMuscles}
            </div>
            <div className="text-slate-400 pl-6">
              <strong className="text-slate-300">Başlangıç Ağırlığı İpucu:</strong> {exercise.startWeightHint}
            </div>
          </div>

          {/* Technique */}
          <div className="space-y-3">
            <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-3.5">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs uppercase tracking-wider mb-1.5">
                <CheckCircle2 className="w-4 h-4" /> Doğru Uygulanış
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">{exercise.instructions}</p>
            </div>

            <div className="bg-cyan-500/5 border border-cyan-500/20 rounded-xl p-3.5">
              <div className="flex items-center gap-2 text-cyan-400 font-semibold text-xs uppercase tracking-wider mb-1">
                <Wind className="w-4 h-4" /> Nefes Kontrolü
              </div>
              <p className="text-sm text-slate-200">{exercise.breathing}</p>
            </div>

            <div className="bg-rose-500/5 border border-rose-500/20 rounded-xl p-3.5">
              <div className="flex items-center gap-2 text-rose-400 font-semibold text-xs uppercase tracking-wider mb-1">
                <AlertTriangle className="w-4 h-4" /> Sık Yapılan Hatalar
              </div>
              <p className="text-sm text-slate-200">{exercise.mistakes}</p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-800">
            <a
              href={exrxSearch}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-emerald-400 transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>ExRx / MuscleWiki Teknik Referansı</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition"
            >
              Anladım, Kapat
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
