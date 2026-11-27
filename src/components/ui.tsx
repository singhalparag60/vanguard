import { forwardRef, useCallback, useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { X } from 'lucide-react';

export interface LiquidPillState {
  left: number;
  top: number;
  width: number;
  height: number;
  ready: boolean;
}

export function useLiquidFlow(activeKey: string | null) {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLElement | null>>({});
  const [pill, setPill] = useState<LiquidPillState>({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    ready: false,
  });
  const [flowing, setFlowing] = useState(false);

  const measure = useCallback(() => {
    if (!activeKey) {
      setPill((p) => (p.ready ? { ...p, ready: false } : p));
      return;
    }
    const container = containerRef.current;
    const el = itemRefs.current[activeKey];
    if (!container || !el) return;
    const next: LiquidPillState = {
      left: el.offsetLeft,
      top: el.offsetTop,
      width: el.offsetWidth,
      height: el.offsetHeight,
      ready: true,
    };
    setPill((prev) => {
      if (
        prev.ready &&
        (prev.left !== next.left || prev.top !== next.top || prev.width !== next.width || prev.height !== next.height)
      ) {
        setFlowing(true);
      }
      return next;
    });
  }, [activeKey]);

  useEffect(() => {
    const id = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(id);
  }, [measure]);

  useEffect(() => {
    if (!flowing) return;
    const t = setTimeout(() => setFlowing(false), 400);
    return () => clearTimeout(t);
  }, [flowing]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(container);
    return () => ro.disconnect();
  }, [measure]);

  const register = useCallback(
    (key: string) => (el: HTMLElement | null) => {
      itemRefs.current[key] = el;
    },
    [],
  );

  return { containerRef, register, pill, flowing };
}

export function LiquidPill({
  pill,
  flowing,
  variant = 'solid',
  className = 'rounded-full',
}: {
  pill: LiquidPillState;
  flowing: boolean;
  variant?: 'solid' | 'soft';
  className?: string;
}) {
  if (!pill.ready || pill.width === 0) return null;
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute left-0 top-0 z-0 ${
        variant === 'soft' ? 'liquid-pill-soft' : 'liquid-pill-flow'
      } ${className}`}
      style={{
        width: pill.width,
        height: pill.height,
        transform: `translate3d(${pill.left}px, ${pill.top}px, 0) ${
          flowing ? 'scaleX(1.06) scaleY(0.94)' : 'scaleX(1) scaleY(1)'
        }`,
      }}
    />
  );
}

export const TapButton = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement> & { strong?: boolean }>(
  function TapButton({ className = '', children, onClick, ...rest }, ref) {
    const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

    return (
      <button
        ref={ref}
        {...rest}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const id = Date.now() + Math.random();
          setRipples((r) => [...r, { id, x: e.clientX - rect.left, y: e.clientY - rect.top }]);
          setTimeout(() => setRipples((r) => r.filter((rp) => rp.id !== id)), 600);
          onClick?.(e);
        }}
        className={`relative overflow-hidden btn-press ${className}`}
      >
        {ripples.map((r) => (
          <span
            key={r.id}
            className="tap-ripple absolute w-6 h-6 rounded-full bg-white/45 pointer-events-none"
            style={{ left: r.x - 12, top: r.y - 12 }}
          />
        ))}
        {children}
      </button>
    );
  },
);

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  wide?: boolean;
}

export function Modal({ open, onClose, title, children, wide }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm fade-in" onClick={onClose} />
      <div
        className={`glass-deep relative w-full ${wide ? 'max-w-2xl' : 'max-w-lg'} rounded-t-3xl sm:rounded-3xl max-h-[92vh] overflow-y-auto scale-up`}
      >
        <div className="sticky top-0 glass-deep rounded-t-3xl flex items-center justify-between px-6 py-4 border-b border-white/60 z-10">
          <div className="font-bold text-slate-900 text-lg">{title}</div>
          <TapButton
            onClick={onClose}
            className="p-2 rounded-full bg-white/80 border border-white/90 shadow-sm text-slate-500 hover:text-slate-900"
            aria-label="Close"
          >
            <X size={18} />
          </TapButton>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export function useHoldButton(durationMs: number, oncomplete: () => void) {
  const [progress, setProgress] = useState(0);
  const raf = useRef<number | null>(null);
  const start = useRef<number | null>(null);

  const stop = () => {
    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = null;
    start.current = null;
    setProgress(0);
  };

  const begin = () => {
    const step = (t: number) => {
      if (start.current === null) start.current = t;
      const p = Math.min(1, (t - start.current) / durationMs);
      setProgress(p);
      if (p >= 1) {
        stop();
        oncomplete();
        return;
      }
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  useEffect(() => () => { if (raf.current) cancelAnimationFrame(raf.current); }, []);

  return { progress, begin, stop };
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function PhotoPlaceholder({ hue, label, className = '' }: { hue: number; label?: string; className?: string }) {
  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        background: `linear-gradient(135deg, hsl(${hue} 65% 88%), hsl(${(hue + 40) % 360} 60% 78%))`,
      }}
    >
      <div
        className="absolute inset-0 opacity-30"
        style={{
          background: `radial-gradient(18rem 12rem at 20% 20%, hsl(${(hue + 60) % 360} 70% 90%), transparent 65%)`,
        }}
      />
      {label && (
        <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-white/80 backdrop-blur text-[11px] font-semibold text-slate-700 border border-white/90">
          {label}
        </div>
      )}
    </div>
  );
}
