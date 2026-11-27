import { useMemo } from 'react';
import { Radar, MapPin, CircleCheck as CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORY_META } from '../data';

const BUILDINGS = [
  { name: 'Cafeteria', x: 22, y: 30 },
  { name: 'Library', x: 55, y: 18 },
  { name: 'Hostel Block B', x: 78, y: 40 },
  { name: 'Lab 2', x: 40, y: 58 },
  { name: 'Main Gate', x: 12, y: 75 },
  { name: 'Sports Complex', x: 62, y: 78 },
  { name: 'Auditorium', x: 86, y: 70 },
];

export function HotspotRadar() {
  const { incidents } = useApp();

  const pins = useMemo(() => {
    return BUILDINGS.map((b) => {
      const active = incidents.filter((i) => i.location === b.name && !i.resolved);
      const resolvedHere = incidents.filter((i) => i.location === b.name && i.resolved);
      let color: 'red' | 'amber' | 'green' | 'none' = 'none';
      if (active.some((i) => i.category === 'security' || i.category === 'medical')) color = 'red';
      else if (active.some((i) => i.category === 'sanitation' || i.category === 'bullying' || i.category === 'staff')) color = 'amber';
      else if (resolvedHere.length > 0 && active.length === 0) color = 'green';
      return {
        ...b,
        color,
        count: active.length,
        top: active.sort((a, b2) => b2.urgencyScore - a.urgencyScore)[0],
        resolvedCount: resolvedHere.length,
      };
    });
  }, [incidents]);

  const pinStyle = (c: string) =>
    c === 'red'
      ? 'bg-red-500 border-red-300 pin-glow'
      : c === 'amber'
        ? 'bg-amber-400 border-amber-200 pin-glow-amber'
        : 'bg-emerald-500 border-emerald-300';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
          Campus Hotspot <span className="italic text-emerald-700">Radar</span>
        </h1>
        <p className="text-sm text-slate-500 mt-1 flex items-center gap-1.5">
          <Radar size={14} className="text-lime-600" /> Live incident pins across campus buildings.
        </p>
      </div>

      <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-600">
        <Legend color="bg-red-500" label="Security / Medical" />
        <Legend color="bg-amber-400" label="Sanitation / Misconduct" />
        <Legend color="bg-emerald-500" label="Resolved / Clear" />
      </div>

      <div className="glass rounded-3xl overflow-hidden">
        <div
          className="relative w-full bg-gradient-to-br from-emerald-50 via-white to-lime-50 border border-white/80"
          style={{ height: 'min(70vw, 30rem)' }}
        >
          {/* Grid lines */}
          <div
            className="absolute inset-0 opacity-[0.35]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(20,83,45,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(20,83,45,0.08) 1px, transparent 1px)',
              backgroundSize: '2.5rem 2.5rem',
            }}
          />
          {/* Paths */}
          <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
            <path d="M12 75 L22 30 L55 18 L78 40 L62 78 L12 75" fill="none" stroke="rgba(20,83,45,0.12)" strokeWidth="0.6" strokeDasharray="2 1.5" />
            <path d="M40 58 L62 78 M40 58 L22 30 M86 70 L78 40" fill="none" stroke="rgba(20,83,45,0.10)" strokeWidth="0.6" strokeDasharray="2 1.5" />
          </svg>

          {pins.map((p) => (
            <div
              key={p.name}
              className="absolute -translate-x-1/2 -translate-y-1/2 group"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            >
              {p.color !== 'none' && (
                <div className={`w-5 h-5 rounded-full border-2 shadow-lg ${pinStyle(p.color)} flex items-center justify-center`}>
                  {p.count > 0 && (
                    <span className="text-[9px] font-extrabold text-white">{p.count}</span>
                  )}
                  {p.color === 'green' && <CheckCircle2 size={10} className="text-white" />}
                </div>
              )}
              {p.color === 'none' && (
                <div className="w-3 h-3 rounded-full bg-slate-300 border border-white shadow" />
              )}
              <div className="absolute left-1/2 -translate-x-1/2 top-full mt-1.5 px-2 py-0.5 rounded-full bg-white/90 backdrop-blur border border-white text-[10px] font-bold text-slate-700 whitespace-nowrap shadow-sm">
                {p.name}
              </div>
              {p.top && (
                <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-3 hidden group-hover:block z-10 w-48 glass-deep rounded-2xl p-3 text-left">
                  <div className="text-[11px] font-bold text-slate-900 leading-snug">{p.top.title}</div>
                  <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1">
                    <MapPin size={9} /> {CATEGORY_META[p.top.category].label} • {p.top.urgencyScore}/100
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* Radar sweep */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="w-56 h-56 rounded-full border border-emerald-200/60 animate-ping" style={{ animationDuration: '3.5s' }} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`w-3 h-3 rounded-full ${color} shadow`} /> {label}
    </div>
  );
}
