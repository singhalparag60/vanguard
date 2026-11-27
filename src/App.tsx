import { useEffect, useState } from 'react';
import { Triangle as AlertTriangle, Camera, Trophy, Radar, LayoutGrid, MessagesSquare, X } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { TapButton, useLiquidFlow, LiquidPill } from './components/ui';
import { Navbar, SosModal } from './components/Navbar';
import { IssueTracker } from './components/IssueTracker';
import { DispatcherDesk } from './components/DispatcherDesk';
import { CampusFeed } from './components/CampusFeed';
import { Leaderboard } from './components/Leaderboard';
import { HotspotRadar } from './components/HotspotRadar';
import { CommunityChat } from './components/CommunityChat';
import { LoginScreen } from './components/LoginScreen';

type Tab = 'issues' | 'feed' | 'leaderboard' | 'radar' | 'desk' | 'chat';

const TABS: { key: Tab; label: string; icon: typeof Camera; student: boolean }[] = [
  { key: 'issues', label: 'Issues', icon: AlertTriangle, student: true },
  { key: 'desk', label: 'Desk', icon: LayoutGrid, student: false },
  { key: 'feed', label: 'Feed', icon: Camera, student: true },
  { key: 'leaderboard', label: 'Ranks', icon: Trophy, student: true },
  { key: 'radar', label: 'Radar', icon: Radar, student: true },
  { key: 'chat', label: 'Community', icon: MessagesSquare, student: true },
];

function Shell() {
  const { role, latestToast, dismissToast } = useApp();
  const [tab, setTab] = useState<Tab>(role === 'dispatcher' ? 'desk' : 'issues');
  const [sosOpen, setSosOpen] = useState(false);

  useEffect(() => {
    setTab((prev) => {
      if (role === 'dispatcher') return 'desk';
      return prev === 'desk' ? 'issues' : prev;
    });
  }, [role]);

  const activeTab: Tab = role === 'student' && tab === 'desk' ? 'issues' : tab;
  const { containerRef, register, pill, flowing } = useLiquidFlow(activeTab);

  return (
    <div className="bg-blooms min-h-screen pb-12">
      <Navbar onSos={() => setSosOpen(true)} />

      <main className="max-w-7xl mx-auto pl-20 sm:pl-28 pr-3 sm:pr-6 pt-6">
        {activeTab === 'issues' && <IssueTracker />}
        {activeTab === 'feed' && <CampusFeed />}
        {activeTab === 'leaderboard' && <Leaderboard />}
        {activeTab === 'radar' && <HotspotRadar />}
        {activeTab === 'desk' && <DispatcherDesk />}
        {activeTab === 'chat' && <CommunityChat />}
      </main>

      {/* Left vertical liquid glass dock */}
      <div className="fixed left-3 sm:left-4 top-1/2 -translate-y-1/2 z-40">
        <div ref={containerRef} className="relative glass rounded-3xl p-1.5 sm:p-2 flex flex-col items-center gap-1.5 shadow-2xl">
          <LiquidPill pill={pill} flowing={flowing} className="rounded-2xl" />
          {TABS.filter((t) => role === 'dispatcher' || t.student).map((t) => {
            const active = activeTab === t.key;
            const isDesk = t.key === 'desk';
            return (
              <TapButton
                key={t.key}
                ref={register(t.key)}
                onClick={() => setTab(t.key)}
                title={isDesk ? 'Desk' : t.label}
                className={`relative z-10 w-14 sm:w-16 flex flex-col items-center gap-1 py-2.5 px-1 rounded-2xl text-[10px] font-bold transition-colors duration-200 ${
                  active
                    ? 'text-white'
                    : 'text-slate-500 hover:text-emerald-800'
                }`}
              >
                <t.icon size={18} />
                <span className="truncate max-w-full">{isDesk ? 'Desk' : t.label}</span>
              </TapButton>
            );
          })}
        </div>
      </div>

      <SosModal open={sosOpen} onClose={() => setSosOpen(false)} />

      {latestToast && (
        <div className="fixed top-20 right-4 z-50 max-w-sm glass-deep rounded-2xl p-4 shadow-2xl border border-emerald-300/60 scale-up flex items-start gap-3">
          <div className="flex-1 min-w-0">
            <div className="font-extrabold text-xs text-slate-900">{latestToast.title}</div>
            <div className="text-xs text-slate-600 mt-0.5 leading-snug">{latestToast.message}</div>
          </div>
          <button
            onClick={dismissToast}
            className="p-1 rounded-full hover:bg-slate-200/60 text-slate-400 hover:text-slate-700"
            aria-label="Dismiss notification"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

function RootContent() {
  const { currentUser } = useApp();
  if (!currentUser) {
    return <LoginScreen />;
  }
  return <Shell />;
}

export default function App() {
  return (
    <AppProvider>
      <RootContent />
    </AppProvider>
  );
}
