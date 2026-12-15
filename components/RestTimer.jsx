import React, { useEffect } from 'react';
import { Timer, X, RotateCcw, Plus } from 'lucide-react';

export default function RestTimer({ secondsLeft, totalSeconds, label, onTick, onReset, onAdd, onClose }) {
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = setInterval(() => onTick(), 1000);
    return () => clearInterval(id);
  }, [secondsLeft, onTick]);

  if (totalSeconds === 0) return null;

  const pct = Math.max(0, Math.min(100, (secondsLeft / totalSeconds) * 100));
  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const finished = secondsLeft === 0;

  return (
    <div className="fixed bottom-20 lg:bottom-6 right-4 z-40 w-72 bg-slate-900 border border-slate-700 rounded-2xl p-3.5 shadow-2xl shadow-black/60">
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <Timer className={`w-4 h-4 shrink-0 ${finished ? 'text-emerald-400 animate-bounce' : 'text-cyan-400'}`} />
          <span className="text-xs font-semibold text-slate-300 truncate">
            {finished ? 'Dinlenme Bitti! Yeni Sete Hazır' : label || 'Dinlenme Sayacı'}
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-slate-500 hover:text-slate-200 p-0.5"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className={`text-3xl font-extrabold tabular-nums ${finished ? 'text-emerald-400' : 'text-white'}`}>
          {mins}:{secs}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onAdd(15)}
            className="px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-0.5"
          >
            <Plus className="w-3 h-3" /> 15s
          </button>
          <button
            type="button"
            onClick={onReset}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
            title="Sıfırla"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden mt-3">
        <div
          className={`h-full transition-all duration-1000 ${finished ? 'bg-emerald-400' : 'bg-cyan-400'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
