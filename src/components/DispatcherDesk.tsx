import { useMemo, useState, useRef, useCallback } from 'react';
import {
  Siren, Sparkles, Trash as Trash2, Shield as ShieldAlert, HeartPulse, UserCog,
  Upload, CircleCheck as CheckCircle2, SquareSplitHorizontal as SplitSquareHorizontal, Radio,
  OctagonX, VolumeX, Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CATEGORY_META } from '../data';
import { Modal, TapButton, timeAgo } from './ui';
import { CATEGORY_VISUALS, RESOLVED_VISUAL, CategoryImage } from '../visuals';
import type { Incident } from '../types';

const ACTIONS = [
  { key: 'Sweeper / Sanitation Crew', short: 'Sanitation', icon: Trash2, style: 'btn-glass text-emerald-800 hover:border-emerald-300' },
  { key: 'Campus Security Patrol', short: 'Security', icon: ShieldAlert, style: 'btn-glass text-red-800 hover:border-red-300' },
  { key: 'Medical Dispensary / First Aid', short: 'Medical', icon: HeartPulse, style: 'btn-glass text-orange-800 hover:border-orange-300' },
  { key: 'Proctor / HR Escalation', short: 'Proctor / HR', icon: UserCog, style: 'btn-glass text-amber-900 hover:border-amber-300' },
];

export function DispatcherDesk() {
  const { incidents, dispatchAction, resolveIncident, sosAlert, stopSos, sirenSilenced, setSirenSilenced } = useApp();
  const [resolveTarget, setResolveTarget] = useState<Incident | null>(null);

  const queue = useMemo(() => {
    const levelOrder: Record<string, number> = { P0: 3, P1: 2, P2: 1 };
    return [...incidents]
      .filter((i) => !i.resolved)
      .sort((a, b) => {
        const lvlDiff = (levelOrder[b.level] || 0) - (levelOrder[a.level] || 0);
        if (lvlDiff !== 0) return lvlDiff;
        return b.urgencyScore - a.urgencyScore;
      });
  }, [incidents]);
  const p0 = queue.filter((i) => i.level === 'P0');

  return (
    <div className="space-y-6">
      {sosAlert && (
        <div className="siren-flash rounded-3xl px-5 py-4 flex flex-wrap items-center gap-4 text-white shadow-xl shadow-red-900/30 border border-red-300/40 rise-in">
          <div className="w-11 h-11 rounded-full bg-white/25 flex items-center justify-center shrink-0 animate-pulse">
            <Siren size={24} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-extrabold tracking-wide text-sm sm:text-base flex items-center gap-2">
              LIVE SOS PANIC ALERT
              <span className="text-[10px] font-bold uppercase bg-white/25 px-2 py-0.5 rounded-full">
                {sosAlert.kind === 'medical' ? 'Medical' : 'Security'}
              </span>
            </div>
            <div className="text-xs sm:text-sm text-white/95 truncate">
              Triggered at {sosAlert.location} • {timeAgo(sosAlert.at)} — Immediate responder dispatch required
            </div>
          </div>
          <TapButton
            onClick={stopSos}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white text-red-700 hover:bg-red-50 font-extrabold text-xs shadow-lg"
          >
            <OctagonX size={15} /> Stop SOS Alert
          </TapButton>
        </div>
      )}

      {p0.length > 0 && (
        <div className={`${sirenSilenced ? 'bg-red-700/95' : 'siren-flash'} rounded-3xl px-5 py-4 flex flex-wrap items-center gap-4 text-white shadow-xl shadow-red-900/20 transition-colors`}>
          <div className={`w-11 h-11 rounded-full bg-white/20 flex items-center justify-center shrink-0 ${sirenSilenced ? '' : 'animate-pulse'}`}>
            <Siren size={24} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="font-extrabold tracking-wide text-sm sm:text-base">
              {sirenSilenced ? 'P0 EMERGENCY (SIREN STOPPED)' : 'P0 EMERGENCY IN PROGRESS'}
            </div>
            <div className="text-xs sm:text-sm text-white/90 truncate">
              {p0.map((i) => `${i.location}: ${i.title}`).join('  •  ')}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!sirenSilenced && (
              <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-bold bg-white/20 px-3 py-1.5 rounded-full">
                <Radio size={13} /> LIVE
              </div>
            )}
            <TapButton
              onClick={() => setSirenSilenced(!sirenSilenced)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/95 hover:bg-white text-red-700 font-extrabold text-xs shadow-md"
            >
              {sirenSilenced ? <Volume2 size={14} /> : <VolumeX size={14} />}
              {sirenSilenced ? 'Resume Alert' : 'Stop SOS Siren'}
            </TapButton>
          </div>
        </div>
      )}

      <div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
          Dispatcher <span className="italic text-emerald-700">Operations Desk</span>
        </h1>
        <p className="text-sm text-slate-500 mt-1 flex items-center gap-1.5">
          <Sparkles size={14} className="text-lime-600" /> The man on the other side — queue strictly ordered by AI urgency.
        </p>
      </div>

      <div className="space-y-4">
        {queue.map((inc, idx) => (
          <QueueRow
            key={inc.id}
            inc={inc}
            rank={idx + 1}
            onDispatch={(action) => dispatchAction(inc.id, action, `Dispatched via desk at ${new Date().toLocaleTimeString()}`)}
            onResolve={() => setResolveTarget(inc)}
          />
        ))}
        {queue.length === 0 && (
          <div className="glass rounded-3xl p-12 text-center">
            <CheckCircle2 size={40} className="mx-auto text-emerald-600 mb-3" />
            <div className="font-bold text-slate-800">Queue clear. Outstanding work.</div>
            <div className="text-sm text-slate-500">No open incidents right now.</div>
          </div>
        )}
      </div>

      <ResolveModal
        inc={resolveTarget}
        onClose={() => setResolveTarget(null)}
        onConfirm={(note, photo) => {
          if (resolveTarget) resolveIncident(resolveTarget.id, note, photo);
          setResolveTarget(null);
        }}
      />
    </div>
  );
}

function QueueRow({
  inc, rank, onDispatch, onResolve,
}: { inc: Incident; rank: number; onDispatch: (a: string) => void; onResolve: () => void }) {
  const meta = CATEGORY_META[inc.category];
  const [dispatched, setDispatched] = useState<string | null>(null);

  const doDispatch = (action: string) => {
    setDispatched(action);
    onDispatch(action);
  };

  return (
    <div className="glass rounded-3xl overflow-hidden rise-in" style={{ animationDelay: `${rank * 50}ms` }}>
      <div className="flex flex-col lg:flex-row lg:items-stretch gap-4 p-4 sm:p-5">
        <div className="flex items-center gap-4 min-w-0 flex-1">
          <CategoryImage
            visual={CATEGORY_VISUALS[inc.category]}
            photoUrl={inc.photoUrl}
            variant={inc.id.charCodeAt(inc.id.length - 1) % 2}
            className="shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-2xl hidden sm:block"
          />
          <div className={`shrink-0 w-14 h-14 rounded-2xl flex flex-col items-center justify-center font-extrabold text-lg ${
            inc.level === 'P0' ? 'bg-red-500 text-white shadow-lg shadow-red-500/40'
            : inc.level === 'P1' ? 'bg-amber-400 text-amber-950'
            : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
          }`}>
            {inc.level}
            <span className="text-[10px] font-bold opacity-80">{inc.urgencyScore}</span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-bold text-slate-900 text-sm">{rank}. {inc.title}</span>
              <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                inc.level === 'P0'
                  ? 'bg-red-100 text-red-700 border border-red-200'
                  : inc.level === 'P1'
                    ? 'bg-amber-100 text-amber-800 border border-amber-200'
                    : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
              }`}>
                {inc.level === 'P0' ? '🔴 Critical Priority' : inc.level === 'P1' ? '🟠 High Priority' : '🟢 Normal Priority'}
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${meta.tint}`}>{meta.emoji} {meta.label}</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 font-medium">
              <span>📍 {inc.location}</span>
              <span>🕒 {timeAgo(inc.timestamp)}</span>
              <span className="text-emerald-700 font-bold">
                {inc.assignedTo.startsWith('Dispatched') ? inc.assignedTo : `Assigned: ${inc.assignedTo}`}
              </span>
              {inc.vouches > 0 && <span>👍 {inc.vouches} vouches</span>}
            </div>
            {inc.actionPlan && (
              <div className="text-[11px] text-sky-800 bg-sky-50 border border-sky-200 rounded-lg px-2.5 py-1 mt-1.5 inline-flex items-center gap-1">
                <Sparkles size={11} className="text-sky-600 shrink-0" /> AI Plan: {inc.actionPlan}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row lg:items-center gap-2.5 shrink-0 lg:justify-end">
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5">
            {ACTIONS.map((a) => (
              <TapButton
                key={a.key}
                onClick={() => doDispatch(a.key)}
                title={a.key}
                className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-bold ${a.style} ${
                  dispatched === a.key ? 'ring-2 ring-emerald-500 ring-offset-1 bg-emerald-50/90' : ''
                }`}
              >
                <a.icon size={13} /> {a.short}
              </TapButton>
            ))}
          </div>
          <TapButton
            onClick={onResolve}
            className="flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-lime-400 hover:bg-lime-300 text-slate-950 font-extrabold text-xs btn-glow whitespace-nowrap"
          >
            <Upload size={14} /> Mark Resolved
          </TapButton>
        </div>
      </div>
    </div>
  );
}

function BeforeAfterSlider({ inc }: { inc: Incident }) {
  const [pos, setPos] = useState(50);
  const ref = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const move = useCallback((clientX: number) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)));
  }, []);

  return (
    <div
      ref={ref}
      className="relative h-40 select-none cursor-ew-resize"
      onMouseDown={(e) => { dragging.current = true; move(e.clientX); }}
      onMouseMove={(e) => dragging.current && move(e.clientX)}
      onMouseUp={() => (dragging.current = false)}
      onMouseLeave={() => (dragging.current = false)}
      onTouchStart={(e) => move(e.touches[0].clientX)}
      onTouchMove={(e) => move(e.touches[0].clientX)}
    >
      <CategoryImage visual={CATEGORY_VISUALS[inc.category]} photoUrl={inc.photoUrl} variant={0} className="absolute inset-0" />
      <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 0 0 ${pos}%)` }}>
        <CategoryImage visual={RESOLVED_VISUAL} photoUrl={inc.resolvedPhoto} variant={1} className="absolute inset-0" />
      </div>
      <div className="absolute inset-y-0 w-1 bg-white shadow-lg pointer-events-none" style={{ left: `${pos}%` }}>
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-white shadow-xl flex items-center justify-center border border-slate-200">
          <SplitSquareHorizontal size={16} className="text-slate-600" />
        </div>
      </div>
    </div>
  );
}

function ResolveModal({
  inc, onClose, onConfirm,
}: { inc: Incident | null; onClose: () => void; onConfirm: (note: string, photo: string | null) => void }) {
  const [photo, setPhoto] = useState<string | null>(null);
  const [note, setNote] = useState('');

  const reset = () => { setPhoto(null); setNote(''); onClose(); };

  return (
    <Modal open={!!inc} onClose={reset} title={<span className="flex items-center gap-2"><CheckCircle2 size={18} className="text-emerald-600" /> Proof of Resolution</span>}>
      {inc && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4">
            <div className="font-bold text-sm text-slate-900">{inc.title}</div>
            <div className="text-xs text-slate-500 mt-0.5">{inc.location} • {CATEGORY_META[inc.category].label}</div>
          </div>

          <label className="block">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setPhoto(URL.createObjectURL(f));
              }}
            />
            <div className="cursor-pointer rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 hover:bg-emerald-50 transition-colors p-6 flex flex-col items-center gap-2 text-center">
              {photo ? (
                <img src={photo} alt="resolved" className="w-full h-40 object-cover rounded-xl" />
              ) : (
                <>
                  <Upload size={30} className="text-emerald-600" />
                  <div className="font-bold text-slate-700 text-sm">Upload the "Resolved" photo</div>
                  <div className="text-xs text-slate-500">Cleaned floor, repaired fixture, cleared area</div>
                </>
              )}
            </div>
          </label>

          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Resolution notes (optional) — e.g. Sweeper Unit 4 cleared all bins, floor washed."
            rows={3}
            className="w-full px-4 py-3 rounded-xl bg-white/90 border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-lime-200 outline-none text-sm transition-all resize-none"
          />

          <div className="rounded-2xl overflow-hidden border border-slate-200">
            <BeforeAfterSlider inc={inc} />
          </div>

          <TapButton
            onClick={() => { onConfirm(note, photo); reset(); }}
            className="w-full py-3 rounded-full bg-lime-400 hover:bg-lime-300 text-slate-950 font-extrabold text-sm btn-glow flex items-center justify-center gap-2"
          >
            <CheckCircle2 size={17} /> Confirm Resolution
          </TapButton>
        </div>
      )}
    </Modal>
  );
}
