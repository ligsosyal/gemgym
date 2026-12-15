import React from 'react';

export default function MiniChart({ points = [], color = '#10b981', unit = '', emptyText = 'Veri girildikçe grafik burada oluşacak.' }) {
  const valid = points.filter((p) => typeof p.value === 'number' && !Number.isNaN(p.value));

  if (valid.length === 0) {
    return (
      <div className="h-44 flex items-center justify-center text-xs text-slate-500 bg-slate-950/60 rounded-xl border border-dashed border-slate-800 px-4 text-center">
        {emptyText}
      </div>
    );
  }

  const width = 420;
  const height = 160;
  const padX = 34;
  const padY = 22;

  const vals = valid.map((p) => p.value);
  let minV = Math.min(...vals);
  let maxV = Math.max(...vals);
  if (minV === maxV) {
    minV -= 1;
    maxV += 1;
  } else {
    const pad = (maxV - minV) * 0.18;
    minV -= pad;
    maxV += pad;
  }

  const coords = valid.map((p, idx) => {
    const x =
      valid.length === 1
        ? width / 2
        : padX + (idx / (valid.length - 1)) * (width - padX * 2);
    const y =
      height - padY - ((p.value - minV) / (maxV - minV)) * (height - padY * 2);
    return { ...p, x, y };
  });

  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
  const areaPath =
    coords.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x} ${height - padY} L ${coords[0].x} ${height - padY} Z`
      : '';

  const gradId = `grad_${color.replace('#', '')}`;

  return (
    <div className="w-full overflow-hidden">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.35" />
            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {[0, 0.5, 1].map((t) => {
          const y = padY + t * (height - padY * 2);
          const v = (maxV - t * (maxV - minV)).toFixed(1);
          return (
            <g key={t}>
              <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="#1e293b" strokeDasharray="3 3" />
              <text x={4} y={y + 3} fill="#64748b" fontSize="9">
                {v}
              </text>
            </g>
          );
        })}

        {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
        {coords.length > 1 && (
          <path d={linePath} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        )}

        {coords.map((c, i) => (
          <g key={i}>
            <circle cx={c.x} cy={c.y} r="4.2" fill="#0f172a" stroke={color} strokeWidth="2.5" />
            <text x={c.x} y={c.y - 9} textAnchor="middle" fill="#e2e8f0" fontSize="9.5" fontWeight="600">
              {c.value}{unit}
            </text>
            <text x={c.x} y={height - 5} textAnchor="middle" fill="#94a3b8" fontSize="9">
              {c.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
