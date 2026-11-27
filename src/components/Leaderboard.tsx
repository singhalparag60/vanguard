import confetti from 'canvas-confetti';
import { Crown, Medal, ShieldCheck, Gift, Zap, Trash as Trash2, Flag, Sparkles, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TapButton } from './ui';

const ICONS = { trash: Trash2, shield: ShieldCheck, zap: Zap, flag: Flag };

export function Leaderboard() {
  const { quests, claimQuest, myPoints } = useApp();

  const celebrate = (questId: string) => {
    claimQuest(questId);
    confetti({
      particleCount: 160,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#A3E635', '#34D399', '#14532D', '#FBBF24', '#F8FAF9'],
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
          Monthly <span className="italic text-emerald-700">Leaderboard</span>
        </h1>
        <p className="text-sm text-slate-500 mt-1 flex items-center gap-1.5">
          <Sparkles size={14} className="text-lime-600" />
          Points = (Urgency × Seriousness) + Speed Bonus + Community Vouches
        </p>
      </div>

      <div className="glass-deep rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-4 bg-gradient-to-r from-[#14532D] to-emerald-800 border-0">
        <div className="w-12 h-12 rounded-full bg-amber-400 flex items-center justify-center shrink-0 shadow-lg">
          <Gift size={24} className="text-amber-900" />
        </div>
        <div className="text-center sm:text-left flex-1">
          <div className="font-extrabold text-white text-lg">₹5,000 Cafeteria Vouchers + Campus Recognition Certificate</div>
          <div className="text-xs text-emerald-100/90">Monthly prize pool • resets in 9 days • top 3 guardians win</div>
        </div>
        <div className="text-center px-4 py-2 rounded-full bg-white/15 backdrop-blur text-white">
          <div className="text-[10px] font-bold uppercase tracking-wide text-emerald-100">Your Points</div>
          <div className="font-extrabold">{myPoints.toLocaleString()}</div>
        </div>
      </div>

      <Podium />

      <div className="glass rounded-3xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wide text-slate-400 border-b border-slate-100">
              <th className="px-5 py-3 font-bold">Rank</th>
              <th className="px-5 py-3 font-bold">Guardian</th>
              <th className="px-5 py-3 font-bold text-right hidden sm:table-cell">Reports</th>
              <th className="px-5 py-3 font-bold text-right hidden md:table-cell">Trust</th>
              <th className="px-5 py-3 font-bold text-right">Points</th>
            </tr>
          </thead>
          <tbody>
            {leaderboard.map((e) => (
              <tr key={e.id} className="border-b border-slate-50 last:border-0 hover:bg-emerald-50/50 transition-colors">
                <td className="px-5 py-3 font-extrabold text-slate-400">#{e.rank}</td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full ${e.avatarColor} flex items-center justify-center text-white text-xs font-extrabold ring-2 ring-white shadow`}>
                      {e.name[0]}
                    </div>
                    <div>
                      <div className="font-bold text-slate-900">{e.name}</div>
                      <div className="text-[10px] flex items-center gap-1 text-emerald-700 font-semibold">
                        <ShieldCheck size={10} /> {e.trustScore}% Trust Score
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3 text-right text-slate-500 hidden sm:table-cell">{e.reports}</td>
                <td className="px-5 py-3 text-right hidden md:table-cell">
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200">
                    {e.trustScore}%
                  </span>
                </td>
                <td className="px-5 py-3 text-right font-extrabold text-slate-900">{e.points.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <h2 className="font-extrabold text-slate-900 text-lg mb-3 flex items-center gap-2">
          <Zap size={18} className="text-lime-600" /> Active Campus Bounty Quests
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {quests.map((q) => {
            const Icon = ICONS[q.icon];
            const ready = q.progress >= q.goal;
            return (
              <div key={q.id} className={`glass rounded-3xl p-5 flex flex-col gap-3 ${q.claimed ? 'opacity-70' : ''}`}>
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#14532D] flex items-center justify-center shrink-0 shadow-md">
                    <Icon size={20} className="text-lime-300" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-slate-900 text-sm">{q.title}</span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold border border-amber-200">{q.multiplier} Multiplier</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{q.description}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-extrabold text-emerald-700 text-sm">{q.reward}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-lime-400 to-emerald-500 transition-all duration-500"
                      style={{ width: `${Math.min(100, (q.progress / q.goal) * 100)}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-bold text-slate-500">{q.progress}/{q.goal}</span>
                  <TapButton
                    onClick={() => celebrate(q.id)}
                    disabled={!ready || q.claimed}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold ${
                      q.claimed
                        ? 'bg-slate-100 text-slate-400'
                        : ready
                          ? 'bg-lime-400 hover:bg-lime-300 text-slate-950 btn-glow'
                          : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {q.claimed ? <><Lock size={12} /> Claimed</> : ready ? 'Claim Reward' : 'In Progress'}
                  </TapButton>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const leaderboard = [
  { id: 'l1', rank: 1, name: 'Ananya Iyer', points: 2140, trustScore: 100, reports: 18, avatarColor: 'bg-emerald-500' },
  { id: 'l2', rank: 2, name: 'Rahul Mehta', points: 1875, trustScore: 100, reports: 15, avatarColor: 'bg-sky-600' },
  { id: 'l3', rank: 3, name: 'Priya Sharma', points: 1420, trustScore: 100, reports: 12, avatarColor: 'bg-amber-500' },
  { id: 'l4', rank: 4, name: 'Vikram Tanwar', points: 1180, trustScore: 98, reports: 10, avatarColor: 'bg-rose-500' },
  { id: 'l5', rank: 5, name: 'Sana Patel', points: 990, trustScore: 100, reports: 9, avatarColor: 'bg-violet-600' },
  { id: 'l6', rank: 6, name: 'Amit Khanna', points: 845, trustScore: 96, reports: 8, avatarColor: 'bg-teal-600' },
  { id: 'l7', rank: 7, name: 'Neha Rao', points: 720, trustScore: 100, reports: 7, avatarColor: 'bg-orange-500' },
  { id: 'l8', rank: 8, name: 'Zoya Khan', points: 655, trustScore: 94, reports: 6, avatarColor: 'bg-indigo-500' },
  { id: 'l9', rank: 9, name: 'Dev Patel', points: 540, trustScore: 92, reports: 5, avatarColor: 'bg-lime-600' },
  { id: 'l10', rank: 10, name: 'Rohit Verma', points: 470, trustScore: 90, reports: 4, avatarColor: 'bg-cyan-600' },
];

function Podium() {
  const top = leaderboard.slice(0, 3);
  const order = [top[1], top[0], top[2]];
  const heights = ['h-24', 'h-32', 'h-20'];
  const frame = ['ring-slate-300', 'ring-amber-400 shadow-[0_0_30px_rgba(251,191,36,0.5)]', 'ring-amber-700'];
  const labels = [
    <Medal size={16} className="text-slate-400" />,
    <Crown size={18} className="text-amber-500" />,
    <Medal size={16} className="text-amber-700" />,
  ];

  return (
    <div className="glass rounded-3xl p-6 sm:p-8">
      <div className="flex items-end justify-center gap-4 sm:gap-8">
        {order.map((p, i) => (
          <div key={p.id} className="flex flex-col items-center gap-2 flex-1 max-w-[10rem]">
            {labels[i]}
            <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full ${p.avatarColor} flex items-center justify-center text-white font-extrabold text-xl ring-4 ${frame[i]} shadow-lg`}>
              {p.name[0]}
            </div>
            <div className="text-xs font-bold text-slate-900 text-center truncate w-full">{p.name}</div>
            <div className="text-[11px] font-extrabold text-emerald-700">{p.points.toLocaleString()} Pts</div>
            <div className={`w-full ${heights[i]} rounded-t-2xl bg-gradient-to-b from-[#14532D] to-emerald-800 relative overflow-hidden`}>
              <div className="absolute inset-0 shimmer" />
              <div className="absolute top-2 inset-x-0 text-center text-white/90 font-extrabold text-lg">#{p.rank}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
