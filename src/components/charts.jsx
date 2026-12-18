import React, { useMemo, useState } from 'react';

// ============================================================
// Chart SVG ringan untuk dashboard admin (tanpa dependensi berat)
// ============================================================

// ---------- Sparkline ----------
export function Sparkline({ data = [], color = '#6D5DF6', width = 110, height = 38, filled = true }) {
  if (!data.length) return null;
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const step = width / Math.max(data.length - 1, 1);
  const pts = data.map((v, i) => [i * step, height - 4 - ((v - min) / range) * (height - 8)]);
  const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L${width},${height} L0,${height} Z`;
  const gid = useMemo(() => `sg-${Math.random().toString(36).slice(2, 8)}`, []);
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {filled && <path d={area} fill={`url(#${gid})`} />}
      <path d={line} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ---------- Bar Chart (bisa 2 seri) ----------
export function BarChart({ data = [], height = 230, colors = ['#6D5DF6', '#22D3EE'], labels = [] }) {
  const [hover, setHover] = useState(null);
  const max = Math.max(...data.flatMap((d) => d.values), 1);
  return (
    <div className="min-w-0">
      <div className="flex items-end gap-1.5 sm:gap-3" style={{ height }}>
        {data.map((d, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1.5 min-w-0 relative"
            onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            {hover === i && (
              <div className="absolute -top-9 left-1/2 -translate-x-1/2 bg-slate-800 dark:bg-slate-700 text-white text-[11px] rounded-lg px-2 py-1 whitespace-nowrap z-10 shadow-lg">
                {d.values.map((v, vi) => (
                  <div key={vi}>{labels[vi] ? `${labels[vi]}: ` : ''}{v.toLocaleString('id-ID')}</div>
                ))}
              </div>
            )}
            <div className="flex items-end gap-1 w-full justify-center" style={{ height: height - 24 }}>
              {d.values.map((v, vi) => (
                <div
                  key={vi}
                  className="rounded-t-lg transition-all duration-500 hover:opacity-80"
                  style={{
                    height: `${Math.max((v / max) * 100, 2)}%`,
                    width: d.values.length > 1 ? '34%' : '58%',
                    background: `linear-gradient(180deg, ${colors[vi]} 0%, ${colors[vi]}CC 100%)`,
                  }}
                />
              ))}
            </div>
            <span className="text-[10px] sm:text-xs text-slate-400 font-medium truncate w-full text-center">{d.label}</span>
          </div>
        ))}
      </div>
      {/* Legend di bawah grafik (mobile friendly) */}
      {labels.length > 0 && (
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-3 justify-center">
          {labels.map((l, i) => (
            <span key={l} className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: colors[i] }} /> {l}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- Donut Chart ----------
export function DonutChart({ segments = [], size = 190, thickness = 30, centerLabel, centerValue }) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const r = (size - thickness) / 2;
  const cx = size / 2;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="flex items-center gap-5 flex-wrap justify-center">
      <svg width={size} height={size} className="-rotate-90 shrink-0">
        <circle cx={cx} cy={cx} r={r} fill="none" className="stroke-slate-100 dark:stroke-white/10" strokeWidth={thickness} />
        {segments.map((s, i) => {
          const len = (s.value / total) * circ;
          const el = (
            <circle
              key={i}
              cx={cx} cy={cx} r={r} fill="none"
              stroke={s.color} strokeWidth={thickness}
              strokeDasharray={`${len} ${circ - len}`}
              strokeDashoffset={-offset}
              strokeLinecap="butt"
              className="transition-all duration-700"
            />
          );
          offset += len;
          return el;
        })}
        <g className="rotate-90" style={{ transformOrigin: 'center' }}>
          <text x={cx} y={cx - 6} textAnchor="middle" className="fill-slate-800 dark:fill-slate-100" style={{ fontSize: 26, fontWeight: 800 }}>{centerValue}</text>
          <text x={cx} y={cx + 16} textAnchor="middle" className="fill-slate-400 dark:fill-slate-400" style={{ fontSize: 11, fontWeight: 600 }}>{centerLabel}</text>
        </g>
      </svg>
      <div className="space-y-2">
        {segments.map((s, i) => (
          <div key={i} className="flex items-center gap-2 text-xs">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: s.color }} />
            <span className="text-slate-600 dark:text-slate-300 font-medium">{s.label}</span>
            <span className="text-slate-400 ml-auto pl-4">{Math.round((s.value / total) * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- Horizontal bars ----------
export function HBars({ data = [], color = '#6D5DF6', format = (v) => v }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="space-y-3.5">
      {data.map((d, i) => (
        <div key={i}>
          <div className="flex justify-between text-xs mb-1">
            <span className="font-semibold text-slate-600 truncate pr-2">{d.label}</span>
            <span className="text-slate-400 shrink-0">{format(d.value)}</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${(d.value / max) * 100}%`, background: `linear-gradient(90deg, ${color}, ${color}99)` }}
            />
          </div>
        </div>
      ))}
      {data.length === 0 && <p className="text-xs text-slate-400 text-center py-4">Belum ada data</p>}
    </div>
  );
}

// ---------- Area Line chart ----------
export function AreaChart({ data = [], color = '#6D5DF6', height = 220, format = (v) => v }) {
  const [hover, setHover] = useState(null);
  const width = 720;
  if (!data.length) return <p className="text-xs text-slate-400 text-center py-8">Belum ada data</p>;
  const max = Math.max(...data.map((d) => d.value), 1);
  const step = width / Math.max(data.length - 1, 1);
  const pts = data.map((d, i) => [i * step, height - 30 - (d.value / max) * (height - 60)]);
  const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  const area = `${line} L${width},${height} L0,${height} Z`;
  const gid = `ag-${color.replace('#', '')}`;
  // Tipisk label sumbu X otomatis di layar kecil: tampilkan maks ~8 label
  const labelEvery = Math.max(Math.ceil(data.length / 8), 1);
  const showLabel = (i) =>
    data.length <= 8 || i === 0 || i === data.length - 1 || i % labelEvery === 0;
  return (
    <div className="relative w-full min-w-0">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.3" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1="0" x2={width} y1={height * f} y2={height * f} className="stroke-slate-100 dark:stroke-white/10" strokeWidth="1" />
        ))}
        <path d={area} fill={`url(#${gid})`} />
        <path d={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {pts.map((p, i) => (
          <g key={i}>
            <circle cx={p[0]} cy={p[1]} r={hover === i ? 6 : 3.5} className="fill-white dark:fill-slate-700 cursor-pointer transition-all" stroke={color} strokeWidth="2.5"
              style={{ pointerEvents: 'all' }}
              onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} />
            {showLabel(i) && (
              <text x={p[0]} y={height - 8} textAnchor="middle" style={{ fontSize: 11 }} className="fill-slate-400 font-medium">{data[i].label}</text>
            )}
          </g>
        ))}
        {hover !== null && (
          <g>
            <rect x={Math.min(Math.max(pts[hover][0] - 62, 0), width - 124)} y={Math.max(pts[hover][1] - 52, 4)} width="124" height="38" rx="9" fill="#1E293B" />
            <text x={Math.min(Math.max(pts[hover][0], 62), width - 62)} y={Math.max(pts[hover][1] - 28, 28)} textAnchor="middle" style={{ fontSize: 12, fontWeight: 700, fill: '#fff' }}>
              {format(data[hover].value)}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
