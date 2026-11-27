import { useState } from 'react';
import { ShieldCheck, Triangle as AlertTriangle, Siren, CircleCheck as CheckCircle2, Trophy, Zap, Sun, Moon, Bell, User, Award, Shield, Cpu } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal, TapButton, useHoldButton, useLiquidFlow, LiquidPill, timeAgo } from './ui';
import { getSavedGeminiKey, saveGeminiKey, testGeminiConnection } from '../services/geminiAiService';
import type { Role } from '../types';

function playSosSiren(durationMs = 3000) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;
    const totalSec = durationMs / 1000;
    const step = 0.28;
    for (let t = 0; t < totalSec; t += step) {
      const freq = Math.floor(t / step) % 2 === 0 ? 880 : 620;
      osc.frequency.setValueAtTime(freq, now + t);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.08);
    gain.gain.setValueAtTime(0.18, now + totalSec - 0.25);
    gain.gain.exponentialRampToValueAtTime(0.001, now + totalSec);

    osc.start(now);
    osc.stop(now + totalSec);
    setTimeout(() => { ctx.close().catch(() => {}); }, durationMs + 150);
  } catch {
    // audio blocked or unavailable
  }
}

export function Navbar({ onSos }: { onSos: () => void }) {
  const { role, setRole, myPoints, darkMode, toggleDarkMode, notifications, markNotificationsRead, incidents, aiKeyActive, refreshAiStatus } = useApp();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState(() => getSavedGeminiKey());
  const [aiStatusMsg, setAiStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [testingAi, setTestingAi] = useState(false);
  const rank = 3;
  const unreadCount = (notifications || []).filter((n) => !n.read).length;
  const solvedCount = incidents.filter((i) => i.resolved).length;

  const handleTestAi = async () => {
    setTestingAi(true);
    setAiStatusMsg(null);
    saveGeminiKey(apiKeyInput);
    refreshAiStatus();
    const res = await testGeminiConnection(apiKeyInput);
    setAiStatusMsg({ ok: res.ok, text: res.message });
    setTestingAi(false);
  };

  return (
    <>
      <div className="sticky top-3 z-40 px-3 sm:px-6">
        <nav className="glass rounded-full max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2.5 mr-auto">
            <img
              src="/vanguard-logo.svg"
              alt="Vanguard"
              className="w-10 h-10 object-contain drop-shadow-md"
            />
            <div className="leading-tight">
              <div className="font-extrabold text-slate-900 tracking-tight text-lg">
                Van<span className="italic text-emerald-700">guard</span>
              </div>
              <div className="hidden sm:flex items-center gap-1 text-[10px] font-semibold text-emerald-700/80">
                <ShieldCheck size={11} /> Campus Protection &amp; Resolution
              </div>
            </div>
          </div>

          <RoleSwitcher role={role} onChange={setRole} />

          <div className="hidden lg:flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#14532D] text-white text-xs font-bold shadow-md shadow-emerald-900/20">
              <Trophy size={13} className="text-amber-300" /> #{rank} {role === 'student' ? 'Campus Guardian' : 'Dispatcher'}
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-lime-400 text-slate-950 text-xs font-extrabold btn-glow">
              <Zap size={13} /> {myPoints.toLocaleString()} Pts
            </div>
          </div>

          <TapButton
            onClick={() => setAiOpen(true)}
            title="Configure Functioning AI Model (Gemini 2.5 Flash)"
            className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${
              aiKeyActive
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                : 'btn-glass text-slate-700 hover:text-emerald-700'
            }`}
          >
            <Cpu size={14} className={aiKeyActive ? 'text-emerald-600' : ''} />
            {aiKeyActive ? 'Gemini AI Live' : 'AI Model'}
          </TapButton>

          <TapButton
            onClick={toggleDarkMode}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={darkMode ? 'Light Mode' : 'Dark Mode'}
            className="p-2.5 rounded-full btn-glass text-slate-700 hover:text-emerald-700"
          >
            {darkMode ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} />}
          </TapButton>

          <TapButton
            onClick={() => {
              setNotifOpen(true);
              markNotificationsRead();
            }}
            aria-label="Dispatch & Ticket Notifications"
            title="Live Dispatch & Ticket Updates"
            className="relative p-2.5 rounded-full btn-glass text-slate-700 hover:text-emerald-700"
          >
            <Bell size={16} />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-600 text-white text-[10px] font-extrabold flex items-center justify-center shadow">
                {unreadCount}
              </span>
            )}
          </TapButton>

          <TapButton
            onClick={onSos}
            className="sos-pulse flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full bg-red-500 hover:bg-red-400 text-white font-extrabold text-xs sm:text-sm tracking-wide"
          >
            <Siren size={16} /> SOS
          </TapButton>

          <TapButton
            onClick={() => setProfileOpen(true)}
            aria-label="User Account"
            title="Priya Sharma — Account & Points"
            className="relative w-9 h-9 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white font-extrabold text-xs flex items-center justify-center ring-2 ring-white/90 shadow-md"
          >
            <User size={16} />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
          </TapButton>
        </nav>
      </div>

      {/* Live Dispatch & Closure Notifications Modal */}
      <Modal
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        title={<span className="flex items-center gap-2"><Bell size={18} className="text-emerald-600" /> Live Dispatch & Ticket Updates</span>}
      >
        <div className="space-y-3">
          {(notifications || []).length === 0 ? (
            <div className="text-center py-8 text-sm text-slate-500">No notifications yet.</div>
          ) : (
            (notifications || []).map((n) => (
              <div
                key={n.id}
                className="rounded-2xl p-3.5 bg-slate-50 border border-slate-100 flex items-start gap-3"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-slate-900">{n.title}</span>
                    <span className="text-[11px] text-slate-400 shrink-0">{timeAgo(n.at)}</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{n.message}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </Modal>

      {/* User Account Profile Modal */}
      <Modal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        title={<span className="flex items-center gap-2"><User size={18} className="text-emerald-600" /> Campus Account</span>}
      >
        <div className="space-y-5">
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 text-white font-extrabold text-xl flex items-center justify-center shadow-lg">
              P
            </div>
            <div className="flex-1">
              <div className="font-extrabold text-base text-slate-900">Priya Sharma</div>
              <div className="text-xs text-slate-500">B.Tech CSE • Campus ID #CP-2048</div>
              <div className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                <Award size={12} /> #{rank} {role === 'student' ? 'Campus Guardian' : 'Lead Dispatcher'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="text-lg font-extrabold text-emerald-700">{myPoints.toLocaleString()}</div>
              <div className="text-[11px] text-slate-500 font-semibold">Total Points</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="text-lg font-extrabold text-slate-900 flex items-center justify-center gap-1">
                <Shield size={15} className="text-emerald-600" /> 100%
              </div>
              <div className="text-[11px] text-slate-500 font-semibold">Trust Score</div>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <div className="text-lg font-extrabold text-slate-900">{solvedCount}</div>
              <div className="text-[11px] text-slate-500 font-semibold">Campus Solved</div>
            </div>
          </div>

          <div className="text-xs text-slate-500 bg-emerald-50/70 border border-emerald-200 rounded-xl p-3">
            💡 You earn <span className="font-bold text-emerald-800">+20 to +50 Pts</span> when you report a new issue, <span className="font-bold text-emerald-800">+5 Pts</span> for vouching, and <span className="font-bold text-emerald-800">+30 Pts</span> when an issue is resolved!
          </div>
        </div>
      </Modal>

      {/* AI Model Configuration Modal */}
      <Modal
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        title={<span className="flex items-center gap-2"><Cpu size={18} className="text-emerald-600" /> Functioning AI Triage Model</span>}
      >
        <div className="space-y-4">
          <div className={`rounded-2xl p-3.5 border text-xs ${
            aiKeyActive
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-sky-50 border-sky-200 text-sky-900'
          }`}>
            <div className="font-extrabold">
              {aiKeyActive ? '⚡ Active Mode: Google Gemini 2.5 Flash (Vision + Text)' : '🧠 Active Mode: Built-in Local NLP Triage Model'}
            </div>
            <p className="mt-1 opacity-85">
              {aiKeyActive
                ? 'Every new incident report and uploaded photo is analyzed live by Gemini AI for urgency, category, and dispatcher action plan.'
                : 'Currently using the built-in keyword & severity AI engine. Paste a Google Gemini API key below to upgrade to live Gemini Vision + LLM analysis.'}
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">Google Gemini API Key (Optional)</label>
            <input
              type="password"
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full px-4 py-2.5 rounded-xl bg-white/90 border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-lime-200 outline-none text-sm"
            />
          </div>

          {aiStatusMsg && (
            <div className={`text-xs font-semibold px-3 py-2 rounded-xl border ${
              aiStatusMsg.ok
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}>
              {aiStatusMsg.text}
            </div>
          )}

          <div className="flex items-center gap-2">
            <TapButton
              onClick={handleTestAi}
              disabled={testingAi}
              className="flex-1 py-2.5 rounded-full bg-lime-400 hover:bg-lime-300 text-slate-950 font-extrabold text-xs btn-glow"
            >
              {testingAi ? 'Testing Connection...' : 'Save & Test Gemini AI'}
            </TapButton>
            {apiKeyInput && (
              <TapButton
                onClick={() => {
                  setApiKeyInput('');
                  saveGeminiKey('');
                  refreshAiStatus();
                  setAiStatusMsg({ ok: true, text: 'Cleared key. Switched to built-in Local NLP AI model.' });
                }}
                className="px-4 py-2.5 rounded-full btn-glass text-xs font-bold text-slate-600"
              >
                Use Local AI
              </TapButton>
            )}
          </div>
        </div>
      </Modal>
    </>
  );
}

function RoleSwitcher({ role, onChange }: { role: Role; onChange: (r: Role) => void }) {
  const { containerRef, register, pill, flowing } = useLiquidFlow(role);

  return (
    <div ref={containerRef} className="relative glass rounded-full p-1 flex border border-white/80 shadow-inner">
      <LiquidPill pill={pill} flowing={flowing} />
      <TapButton
        ref={register('student')}
        onClick={() => onChange('student')}
        className={`relative z-10 px-3 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition-colors duration-200 ${
          role === 'student'
            ? 'text-white'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        🎓 <span className="hidden sm:inline">Student Campus View</span><span className="sm:hidden">Student</span>
      </TapButton>
      <TapButton
        ref={register('dispatcher')}
        onClick={() => onChange('dispatcher')}
        className={`relative z-10 px-3 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-bold transition-colors duration-200 ${
          role === 'dispatcher'
            ? 'text-white'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        🛡️ <span className="hidden sm:inline">Dispatcher Desk</span><span className="sm:hidden">Dispatcher</span>
      </TapButton>
    </div>
  );
}

export function SosModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { triggerSos } = useApp();
  const [stage, setStage] = useState<'hold' | 'type' | 'sent'>('hold');
  const [kind, setKind] = useState<'medical' | 'security' | null>(null);
  const { progress, begin, stop } = useHoldButton(2000, () => setStage('type'));

  const reset = () => {
    setStage('hold');
    setKind(null);
    onClose();
  };

  const fire = (selectedKind: 'medical' | 'security') => {
    setKind(selectedKind);
    playSosSiren(3000);
    triggerSos(selectedKind, 'Main Campus Quad');
    setStage('sent');
    setTimeout(reset, 2200);
  };

  return (
    <Modal open={open} onClose={reset} title={<span className="flex items-center gap-2 text-red-600"><AlertTriangle size={20} /> Emergency SOS</span>}>
      {stage === 'hold' && (
        <div className="flex flex-col items-center gap-6 py-6">
          <p className="text-sm text-slate-600 text-center max-w-xs">
            Press and hold for <span className="font-bold">2 seconds</span> to alert campus responders with your live location.
          </p>
          <button
            onMouseDown={begin}
            onMouseUp={stop}
            onMouseLeave={stop}
            onTouchStart={(e) => { e.preventDefault(); begin(); }}
            onTouchEnd={stop}
            className="relative w-36 h-36 rounded-full bg-red-500 hover:bg-red-400 text-white font-extrabold text-lg select-none btn-press shadow-[0_0_40px_rgba(239,68,68,0.5)]"
          >
            <svg className="absolute inset-0 -rotate-90" viewBox="0 0 144 144">
              <circle
                cx="72" cy="72" r="66" fill="none" stroke="rgba(255,255,255,0.95)" strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 66}
                strokeDashoffset={2 * Math.PI * 66 * (1 - progress)}
              />
            </svg>
            HOLD
          </button>
          <div className="text-xs font-semibold text-slate-400">Hold-to-confirm prevents accidental dispatches</div>
        </div>
      )}

      {stage === 'type' && (
        <div className="flex flex-col gap-4">
          <p className="text-sm text-slate-600 font-semibold text-center">What kind of emergency?</p>
          <div className="grid grid-cols-2 gap-3">
            <TapButton
              onClick={() => fire('medical')}
              className="p-6 rounded-2xl bg-orange-50/80 backdrop-blur border-2 border-orange-200 hover:border-orange-400 hover:bg-orange-100 text-orange-700 font-bold flex flex-col items-center gap-2"
            >
              <Siren size={28} /> Medical
              <span className="text-[11px] font-medium text-orange-500">First Aid / Ambulance</span>
            </TapButton>
            <TapButton
              onClick={() => fire('security')}
              className="p-6 rounded-2xl bg-red-50/80 backdrop-blur border-2 border-red-200 hover:border-red-400 hover:bg-red-100 text-red-700 font-bold flex flex-col items-center gap-2"
            >
              <ShieldCheck size={28} /> Security
              <span className="text-[11px] font-medium text-red-500">Guard Patrol Dispatch</span>
            </TapButton>
          </div>
        </div>
      )}

      {stage === 'sent' && (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <CheckCircle2 size={52} className="text-emerald-600" />
          <div className="font-extrabold text-lg text-slate-900">
            {kind === 'medical' ? 'Medical Team' : 'Security Patrol'} Dispatched
          </div>
          <p className="text-sm text-slate-500"> Responders have your location. Stay where you are if safe.</p>
        </div>
      )}
    </Modal>
  );
}
