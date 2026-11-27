import { useState, type ComponentType, type SVGProps } from 'react';
import { Trash as Trash2, Shield as ShieldAlert, HeartPulse, Triangle as AlertTriangle, ClipboardList, Wrench, PartyPopper, Sprout, Cpu, Camera, CircleCheck as CheckCircle2 } from 'lucide-react';

export interface Visual {
  label: string;
  bg: string;
  bg2: string;
  pattern: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

const dot = 'radial-gradient(circle, rgba(255,255,255,0.55) 1.5px, transparent 1.6px)';
const stripes = 'repeating-linear-gradient(45deg, rgba(255,255,255,0.22) 0 10px, transparent 10px 20px)';
const grid = 'linear-gradient(rgba(255,255,255,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.35) 1px, transparent 1px)';
const waves = 'repeating-radial-gradient(circle at 30% 20%, rgba(255,255,255,0.20) 0 12px, transparent 12px 26px)';

export const CATEGORY_VISUALS: Record<string, Visual> = {
  sanitation: {
    label: 'Sanitation & Garbage',
    bg: 'linear-gradient(135deg, #34D399, #0F766E)',
    bg2: 'linear-gradient(135deg, #6EE7B7, #047857)',
    pattern: dot,
    icon: Trash2,
  },
  security: {
    label: 'Security & Fights',
    bg: 'linear-gradient(135deg, #F87171, #9F1239)',
    bg2: 'linear-gradient(135deg, #FCA5A5, #B91C1C)',
    pattern: stripes,
    icon: ShieldAlert,
  },
  medical: {
    label: 'Medical Urgent',
    bg: 'linear-gradient(135deg, #FB923C, #C2410C)',
    bg2: 'linear-gradient(135deg, #FDBA74, #EA580C)',
    pattern: grid,
    icon: HeartPulse,
  },
  bullying: {
    label: 'Bullying',
    bg: 'linear-gradient(135deg, #FBBF24, #B45309)',
    bg2: 'linear-gradient(135deg, #FDE68A, #D97706)',
    pattern: waves,
    icon: AlertTriangle,
  },
  staff: {
    label: 'Staff Misconduct',
    bg: 'linear-gradient(135deg, #FACC15, #854D0E)',
    bg2: 'linear-gradient(135deg, #FEF08A, #A16207)',
    pattern: stripes,
    icon: ClipboardList,
  },
  facility: {
    label: 'Facility',
    bg: 'linear-gradient(135deg, #38BDF8, #0369A1)',
    bg2: 'linear-gradient(135deg, #7DD3FC, #0284C7)',
    pattern: dot,
    icon: Wrench,
  },
};

export const FEED_VISUALS: Record<string, Visual> = {
  'clean-drive': {
    label: 'Clean Drive',
    bg: 'linear-gradient(135deg, #4ADE80, #166534)',
    bg2: 'linear-gradient(135deg, #86EFAC, #15803D)',
    pattern: dot,
    icon: Sprout,
  },
  club: {
    label: 'Club Event',
    bg: 'linear-gradient(135deg, #38BDF8, #1E40AF)',
    bg2: 'linear-gradient(135deg, #7DD3FC, #1D4ED8)',
    pattern: grid,
    icon: Cpu,
  },
  event: {
    label: 'Campus Event',
    bg: 'linear-gradient(135deg, #E879F9, #A21CAF)',
    bg2: 'linear-gradient(135deg, #F0ABFC, #C026D3)',
    pattern: waves,
    icon: PartyPopper,
  },
  moment: {
    label: 'Campus Moment',
    bg: 'linear-gradient(135deg, #FDBA74, #C2410C)',
    bg2: 'linear-gradient(135deg, #FED7AA, #EA580C)',
    pattern: waves,
    icon: Camera,
  },
};

export const RESOLVED_VISUAL: Visual = {
  label: 'Resolved',
  bg: 'linear-gradient(135deg, #A7F3D0, #047857)',
  bg2: 'linear-gradient(135deg, #D1FAE5, #059669)',
  pattern: dot,
  icon: CheckCircle2,
};

export function CategoryImage({
  visual,
  variant = 0,
  photoUrl,
  className = '',
}: {
  visual: Visual;
  variant?: number;
  photoUrl?: string | null;
  className?: string;
}) {
  const Icon = visual.icon;
  const [imgFailed, setImgFailed] = useState(false);

  if (photoUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={photoUrl}
          alt={visual.label}
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: 'linear-gradient(to top, rgba(15,23,42,0.45) 0%, rgba(15,23,42,0.08) 45%, transparent 100%)' }}
        />
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 backdrop-blur-md border border-white/90 text-[11px] font-bold text-slate-800 shadow-sm">
          <Icon className="w-3 h-3 text-emerald-700" /> {visual.label}
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: variant ? visual.bg2 : visual.bg }}>
      <div className="absolute inset-0 opacity-60" style={{ backgroundImage: visual.pattern, backgroundSize: '22px 22px' }} />
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(16rem 10rem at 75% 15%, rgba(255,255,255,0.35), transparent 60%)' }}
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <Icon className="w-16 h-16 text-white/70 drop-shadow-lg" />
      </div>
      <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/70 backdrop-blur-md border border-white/80 text-[11px] font-bold text-slate-700 shadow-sm">
        <Icon className="w-3 h-3 text-slate-800" /> {visual.label}
      </div>
    </div>
  );
}
