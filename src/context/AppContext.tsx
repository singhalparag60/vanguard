import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type {
  Incident,
  SocialPost,
  Quest,
  DispatchTicket,
  Category,
  ChatMessage,
  AppNotification,
} from '../types';
import {
  SEED_INCIDENTS,
  SEED_POSTS,
  SEED_QUESTS,
  SEED_CHAT_MESSAGES,
} from '../data';
import { getSavedGeminiKey } from '../services/geminiAiService';

const STORAGE_KEY = 'civicpulse-state-v2';

export function levelFor(score: number): 'P0' | 'P1' | 'P2' {
  if (score >= 90) return 'P0';
  if (score >= 70) return 'P1';
  return 'P2';
}

export function aiTriageScore(category: Category, vouches: number, anonymous: boolean): number {
  const base: Record<Category, number> = {
    security: 88,
    medical: 92,
    sanitation: 55,
    bullying: 62,
    staff: 48,
    facility: 40,
  };
  const bump = Math.min(15, vouches * 2);
  const anonBump = anonymous ? 4 : 0;
  return Math.min(99, base[category] + bump + anonBump);
}

export function assignDepartment(category: Category): string {
  const map: Record<Category, string> = {
    sanitation: 'Sweeper Unit 4',
    security: 'Campus Guard Unit 1',
    medical: 'Medical Dispensary',
    bullying: 'Proctor Office',
    staff: 'HR Cell',
    facility: 'Facilities Team',
  };
  return map[category];
}

export interface SosAlert {
  kind: 'medical' | 'security';
  location: string;
  at: string;
}

interface PersistedState {
  incidents: Incident[];
  posts: SocialPost[];
  quests: Quest[];
  tickets: DispatchTicket[];
  chatMessages: ChatMessage[];
  notifications: AppNotification[];
  myPoints: number;
  role: 'student' | 'dispatcher';
  sosAlert: SosAlert | null;
  sirenSilenced: boolean;
  darkMode: boolean;
}

interface AppContextValue extends PersistedState {
  addIncident: (
    input: Omit<Incident, 'id' | 'timestamp' | 'vouches' | 'mergedReports' | 'resolved' | 'level' | 'assignedTo'> & {
      level?: Incident['level'];
      assignedTo?: string;
    },
  ) => void;
  aiKeyActive: boolean;
  refreshAiStatus: () => void;
  vouchIncident: (id: string) => void;
  resolveIncident: (id: string, note: string, photoUrl?: string | null) => void;
  dispatchAction: (incidentId: string, action: string, note: string) => void;
  toggleLike: (postId: string) => void;
  addComment: (postId: string, author: string, text: string) => void;
  addPost: (input: { author: string; caption: string; campusTag: string; avatarColor: string; photoHue: number; photoUrl?: string | null }) => void;
  claimQuest: (questId: string) => void;
  sendChatMessage: (channel: string, text: string) => void;
  reactChatMessage: (msgId: string, emoji: string) => void;
  setRole: (role: 'student' | 'dispatcher') => void;
  sosTriggered: boolean;
  setSosTriggered: (v: boolean) => void;
  triggerSos: (kind: 'medical' | 'security', location?: string) => void;
  stopSos: () => void;
  setSirenSilenced: (v: boolean) => void;
  toggleDarkMode: () => void;
  markNotificationsRead: () => void;
  latestToast: AppNotification | null;
  dismissToast: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const SEED_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: '🧹 Cleaning Team Dispatched',
    message: 'Sweeper Unit 4 was dispatched to Hostel Block B.',
    kind: 'dispatch',
    at: new Date(Date.now() - 25 * 60000).toISOString(),
    read: false,
  },
  {
    id: 'notif-2',
    title: '✅ Ticket Closed',
    message: 'Broken glass shards on Main Gate walkway has been resolved & closed.',
    kind: 'resolved',
    at: new Date(Date.now() - 90 * 60000).toISOString(),
    read: true,
  },
];

function load(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed && Array.isArray(parsed.incidents)) {
        const seedIncMap = new Map(SEED_INCIDENTS.map((i) => [i.id, i]));
        const seedPostMap = new Map(SEED_POSTS.map((p) => [p.id, p]));
        return {
          ...parsed,
          incidents: parsed.incidents.map((inc) => {
            const seed = seedIncMap.get(inc.id);
            return {
              ...inc,
              photoUrl: inc.photoUrl ?? seed?.photoUrl ?? null,
              resolvedPhoto: inc.resolvedPhoto ?? seed?.resolvedPhoto ?? null,
            };
          }),
          posts: (parsed.posts || SEED_POSTS).map((post) => {
            const seed = seedPostMap.get(post.id);
            return {
              ...post,
              photoUrl: post.photoUrl ?? seed?.photoUrl ?? null,
            };
          }),
          chatMessages: Array.isArray(parsed.chatMessages) && parsed.chatMessages.length > 0
            ? parsed.chatMessages
            : SEED_CHAT_MESSAGES,
          notifications: Array.isArray(parsed.notifications) && parsed.notifications.length > 0
            ? parsed.notifications
            : SEED_NOTIFICATIONS,
          darkMode: Boolean(parsed.darkMode),
        };
      }
    }
  } catch {
    // fall through to seed
  }
  return {
    incidents: SEED_INCIDENTS,
    posts: SEED_POSTS,
    quests: SEED_QUESTS,
    tickets: [],
    chatMessages: SEED_CHAT_MESSAGES,
    notifications: SEED_NOTIFICATIONS,
    myPoints: 1420,
    role: 'student',
    sosAlert: null,
    sirenSilenced: false,
    darkMode: false,
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(load);
  const [sosTriggered, setSosTriggered] = useState(false);
  const [latestToast, setLatestToast] = useState<AppNotification | null>(null);
  const [aiKeyActive, setAiKeyActive] = useState(() => Boolean(getSavedGeminiKey()));

  const refreshAiStatus = useCallback(() => {
    setAiKeyActive(Boolean(getSavedGeminiKey()));
  }, []);

  const pushToast = useCallback((notif: AppNotification) => {
    setLatestToast(notif);
    setTimeout(() => {
      setLatestToast((curr) => (curr?.id === notif.id ? null : curr));
    }, 4500);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.darkMode);
  }, [state.darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage full or unavailable
    }
  }, [state]);

  const addIncident = useCallback<AppContextValue['addIncident']>((input) => {
    const score = input.urgencyScore > 0 ? input.urgencyScore : aiTriageScore(input.category, 0, input.anonymous);
    const level = input.level ?? levelFor(score);
    const earned = level === 'P0' ? 50 : level === 'P1' ? 35 : 20;
    const dept = input.assignedTo ?? assignDepartment(input.category);
    const notif: AppNotification = {
      id: `notif-${Date.now()}`,
      title: `🎯 Issue Reported (+${earned} Pts)`,
      message: `${input.title} triaged as ${level} & routed to ${dept}.`,
      kind: 'points',
      at: new Date().toISOString(),
      read: false,
    };
    pushToast(notif);
    setState((s) => ({
      ...s,
      myPoints: s.myPoints + earned,
      notifications: [notif, ...(s.notifications || [])],
      incidents: [
        {
          ...input,
          id: `inc-${Date.now()}`,
          timestamp: new Date().toISOString(),
          vouches: 0,
          mergedReports: 0,
          resolved: false,
          level,
          urgencyScore: score,
          assignedTo: dept,
        },
        ...s.incidents,
      ],
    }));
  }, [pushToast]);

  const vouchIncident = useCallback((id: string) => {
    setState((s) => {
      const incidents = s.incidents.map((inc) => {
        if (inc.id !== id || inc.resolved) return inc;
        const score = Math.min(99, inc.urgencyScore + 2);
        return {
          ...inc,
          vouches: inc.vouches + 1,
          urgencyScore: score,
          level: levelFor(score),
        };
      });
      const bumped = incidents.find((i) => i.id === id);
      const already = s.incidents.find((i) => i.id === id);
      const gained = bumped && already && bumped.vouches > already.vouches ? 5 : 0;
      return { ...s, incidents, myPoints: s.myPoints + gained };
    });
  }, []);

  const resolveIncident = useCallback((id: string, note: string, photoUrl?: string | null) => {
    setState((s) => {
      const target = s.incidents.find((i) => i.id === id);
      if (!target || target.resolved) return s;
      const bonus = 30;
      const notif: AppNotification = {
        id: `notif-${Date.now()}`,
        title: `✅ Ticket Closed (+${bonus} Pts)`,
        message: `"${target.title}" at ${target.location} is completed and closed.`,
        kind: 'resolved',
        at: new Date().toISOString(),
        read: false,
      };
      pushToast(notif);
      return {
        ...s,
        myPoints: s.myPoints + bonus,
        notifications: [notif, ...(s.notifications || [])],
        incidents: s.incidents.map((inc) =>
          inc.id === id ? { ...inc, resolved: true, resolvedPhoto: photoUrl || note || null } : inc,
        ),
      };
    });
  }, [pushToast]);

  const dispatchAction = useCallback((incidentId: string, action: string, note: string) => {
    setState((s) => {
      const target = s.incidents.find((i) => i.id === incidentId);
      const label = action.includes('Sweeper')
        ? '🧹 Cleaning Team Dispatched'
        : action.includes('Medical')
          ? '🚑 Medical Team Dispatched'
          : action.includes('Security')
            ? '🛡️ Security Patrol Dispatched'
            : '⚖️ Proctor / HR Notified';
      const notif: AppNotification = {
        id: `notif-${Date.now()}`,
        title: label,
        message: target
          ? `${action} is on the way to ${target.location} (${target.title}).`
          : `${action} has been dispatched.`,
        kind: 'dispatch',
        at: new Date().toISOString(),
        read: false,
      };
      pushToast(notif);
      return {
        ...s,
        notifications: [notif, ...(s.notifications || [])],
        tickets: [
          { id: `t-${Date.now()}`, incidentId, action, note, at: new Date().toISOString() },
          ...s.tickets,
        ],
        incidents: s.incidents.map((inc) =>
          inc.id === incidentId ? { ...inc, assignedTo: action } : inc,
        ),
      };
    });
  }, [pushToast]);

  const toggleLike = useCallback((postId: string) => {
    setState((s) => ({
      ...s,
      posts: s.posts.map((p) =>
        p.id === postId
          ? { ...p, likedByMe: !p.likedByMe, likes: p.likes + (p.likedByMe ? -1 : 1) }
          : p,
      ),
    }));
  }, []);

  const addComment = useCallback((postId: string, author: string, text: string) => {
    setState((s) => ({
      ...s,
      posts: s.posts.map((p) =>
        p.id === postId ? { ...p, comments: [...p.comments, { author, text }] } : p,
      ),
    }));
  }, []);

  const addPost = useCallback<AppContextValue['addPost']>((input) => {
    setState((s) => ({
      ...s,
      posts: [
        {
          ...input,
          id: `post-${Date.now()}`,
          likes: 0,
          likedByMe: false,
          comments: [],
          timestamp: new Date().toISOString(),
          kind: 'moment' as const,
        },
        ...s.posts,
      ],
    }));
  }, []);

  const claimQuest = useCallback((questId: string) => {
    setState((s) => {
      const quest = s.quests.find((q) => q.id === questId);
      if (!quest || quest.claimed) return s;
      const reward = parseInt(quest.reward.replace(/\D/g, ''), 10) || 0;
      return {
        ...s,
        quests: s.quests.map((q) => (q.id === questId ? { ...q, claimed: true, progress: q.goal } : q)),
        myPoints: s.myPoints + reward,
      };
    });
  }, []);

  const setRole = useCallback((role: 'student' | 'dispatcher') => {
    setState((s) => ({ ...s, role }));
  }, []);

  const sendChatMessage = useCallback((channel: string, text: string) => {
    if (!text.trim()) return;
    setState((s) => ({
      ...s,
      chatMessages: [
        ...(s.chatMessages || SEED_CHAT_MESSAGES),
        {
          id: `msg-${Date.now()}`,
          channel,
          author: 'Priya Sharma',
          avatarColor: 'bg-amber-500',
          roleBadge: s.role === 'dispatcher' ? 'Dispatcher' : '#3 Guardian',
          text: text.trim(),
          timestamp: new Date().toISOString(),
          reactions: [],
        },
      ],
    }));
  }, []);

  const reactChatMessage = useCallback((msgId: string, emoji: string) => {
    setState((s) => ({
      ...s,
      chatMessages: (s.chatMessages || SEED_CHAT_MESSAGES).map((m) => {
        if (m.id !== msgId) return m;
        const existing = m.reactions.find((r) => r.emoji === emoji);
        if (existing) {
          const nextReactions = m.reactions
            .map((r) =>
              r.emoji === emoji
                ? { ...r, reactedByMe: !r.reactedByMe, count: r.count + (r.reactedByMe ? -1 : 1) }
                : r,
            )
            .filter((r) => r.count > 0);
          return { ...m, reactions: nextReactions };
        }
        return { ...m, reactions: [...m.reactions, { emoji, count: 1, reactedByMe: true }] };
      }),
    }));
  }, []);

  const triggerSos = useCallback((kind: 'medical' | 'security', location = 'Main Campus Quad') => {
    setSosTriggered(true);
    setState((s) => ({
      ...s,
      sirenSilenced: false,
      sosAlert: { kind, location, at: new Date().toISOString() },
    }));
  }, []);

  const stopSos = useCallback(() => {
    setSosTriggered(false);
    setState((s) => ({
      ...s,
      sosAlert: null,
      sirenSilenced: true,
    }));
  }, []);

  const setSirenSilenced = useCallback((v: boolean) => {
    setState((s) => ({ ...s, sirenSilenced: v }));
  }, []);

  const toggleDarkMode = useCallback(() => {
    setState((s) => ({ ...s, darkMode: !s.darkMode }));
  }, []);

  const markNotificationsRead = useCallback(() => {
    setState((s) => ({
      ...s,
      notifications: (s.notifications || []).map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const dismissToast = useCallback(() => setLatestToast(null), []);

  const value = useMemo<AppContextValue>(
    () => ({
      ...state,
      addIncident,
      vouchIncident,
      resolveIncident,
      dispatchAction,
      toggleLike,
      addComment,
      addPost,
      claimQuest,
      sendChatMessage,
      reactChatMessage,
      setRole,
      sosTriggered,
      setSosTriggered,
      triggerSos,
      stopSos,
      setSirenSilenced,
      toggleDarkMode,
      markNotificationsRead,
      latestToast,
      dismissToast,
      aiKeyActive,
      refreshAiStatus,
    }),
    [state, addIncident, vouchIncident, resolveIncident, dispatchAction, toggleLike, addComment, addPost, claimQuest, sendChatMessage, reactChatMessage, setRole, sosTriggered, triggerSos, stopSos, setSirenSilenced, toggleDarkMode, markNotificationsRead, latestToast, dismissToast, aiKeyActive, refreshAiStatus],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
