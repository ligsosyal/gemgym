import React, { useEffect, useState } from 'react';
import { RefreshCw, ExternalLink, Play } from 'lucide-react';
import { resolveExerciseGifs } from '../utils/gifResolver';

export default function ExerciseGif({ exercise, size = 'sm', showControls = false, onClick }) {
  const [urls, setUrls] = useState([]);
  const [idx, setIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [allFailed, setAllFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setAllFailed(false);
    setIdx(0);

    resolveExerciseGifs(exercise).then((list) => {
      if (!active) return;
      setUrls(list);
      if (list.length === 0) {
        setAllFailed(true);
        setLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, [exercise]);

  const currentUrl = urls[idx];

  const handleImgError = () => {
    if (idx + 1 < urls.length) {
      setIdx((i) => i + 1);
    } else {
      setAllFailed(true);
      setLoading(false);
    }
  };

  const handleNextVariant = (e) => {
    e.stopPropagation();
    if (urls.length > 1) {
      setLoading(true);
      setAllFailed(false);
      setIdx((i) => (i + 1) % urls.length);
    }
  };

  const sizeClass =
    size === 'lg'
      ? 'w-full h-64 sm:h-72 rounded-2xl'
      : 'w-20 h-20 sm:w-24 sm:h-24 rounded-xl shrink-0';

  const muscleWikiUrl = `https://www.google.com/search?q=${encodeURIComponent(
    `${exercise.referenceQuery || exercise.nameEn} exercise gif form`
  )}`;

  return (
    <div
      onClick={onClick}
      className={`relative overflow-hidden bg-white border border-slate-700/80 flex items-center justify-center group ${sizeClass} ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      {!allFailed && currentUrl ? (
        <>
          {loading && (
            <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center gap-1.5 z-10">
              <div className="w-5 h-5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
              {size === 'lg' && (
                <span className="text-xs text-slate-400">Animasyonlu GIF yükleniyor...</span>
              )}
            </div>
          )}
          <img
            key={currentUrl}
            src={currentUrl}
            alt={`${exercise.nameTr} (${exercise.nameEn}) animasyonu`}
            loading="lazy"
            onLoad={() => setLoading(false)}
            onError={handleImgError}
            className="w-full h-full object-contain p-1 select-none"
          />
          {size === 'sm' && (
            <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/40 transition flex items-center justify-center">
              <span className="opacity-0 group-hover:opacity-100 transition bg-emerald-500 text-slate-950 p-1.5 rounded-full shadow">
                <Play className="w-3.5 h-3.5 fill-current" />
              </span>
            </div>
          )}
          {showControls && urls.length > 1 && (
            <button
              type="button"
              onClick={handleNextVariant}
              title="Alternatif GIF kaynağını göster"
              className="absolute bottom-2.5 right-2.5 bg-slate-900/90 hover:bg-slate-800 text-slate-100 text-xs px-2.5 py-1.5 rounded-lg border border-slate-700 flex items-center gap-1.5 shadow-lg transition"
            >
              <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
              <span>Alternatif GIF ({idx + 1}/{urls.length})</span>
            </button>
          )}
        </>
      ) : (
        <div className="w-full h-full bg-slate-900 flex flex-col items-center justify-center p-2 text-center">
          <svg
            viewBox="0 0 64 64"
            className={`${size === 'lg' ? 'w-16 h-16' : 'w-9 h-9'} text-emerald-400 mb-1`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            <circle cx="32" cy="14" r="5" />
            <path d="M20 26h24M32 19v20M22 50l10-11 10 11" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="8" y="21" width="6" height="10" rx="1.5" />
            <rect x="50" y="21" width="6" height="10" rx="1.5" />
          </svg>
          {size === 'lg' ? (
            <>
              <p className="text-xs text-slate-300 font-medium mt-1">
                Harici GIF şu an yüklenemedi
              </p>
              <a
                href={muscleWikiUrl}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="mt-2 inline-flex items-center gap-1 text-xs text-emerald-400 hover:underline"
              >
                <span>Hareket Demosunu Aç</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </>
          ) : (
            <span className="text-[10px] text-slate-400 font-medium leading-tight">GIF İzle</span>
          )}
        </div>
      )}
    </div>
  );
}
