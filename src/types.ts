export type Role = 'student' | 'dispatcher';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  campusId: string;
  department: string;
  avatarColor: string;
  trustScore: number;
  points: number;
}

export type Category =
  | 'sanitation'
  | 'security'
  | 'medical'
  | 'bullying'
  | 'staff'
  | 'facility';

export type UrgencyLevel = 'P0' | 'P1' | 'P2';

export interface Incident {
  id: string;
  title: string;
  description: string;
  category: Category;
  location: string;
  timestamp: string; // ISO
  reporter: string;
  anonymous: boolean;
  urgencyScore: number; // 0-100
  level: UrgencyLevel;
  assignedTo: string;
  vouches: number;
  mergedReports: number; // co-reporters merged
  resolved: boolean;
  resolvedPhoto?: string | null;
  photoUrl?: string | null;
  photoHue: number; // placeholder gradient seed
  aiReason?: string;
  actionPlan?: string;
  aiSource?: 'gemini' | 'local-ai';
}

export interface SocialPost {
  id: string;
  author: string;
  avatarColor: string;
  campusTag: string;
  caption: string;
  likes: number;
  likedByMe: boolean;
  comments: { author: string; text: string }[];
  photoUrl?: string | null;
  photoHue: number;
  timestamp: string;
  kind: 'event' | 'clean-drive' | 'club' | 'moment';
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  reward: string;
  multiplier: string;
  progress: number;
  goal: number;
  claimed: boolean;
  icon: 'trash' | 'shield' | 'zap' | 'flag';
}

export interface LeaderEntry {
  id: string;
  rank: number;
  name: string;
  points: number;
  trustScore: number;
  reports: number;
  avatarColor: string;
}

export interface TicketUpdate {
  note: string;
  at: string;
}

export interface DispatchTicket {
  id: string;
  incidentId: string;
  action: string;
  note: string;
  at: string;
}

export interface ChatReaction {
  emoji: string;
  count: number;
  reactedByMe?: boolean;
}

export interface ChatMessage {
  id: string;
  channel: string;
  author: string;
  avatarColor: string;
  roleBadge?: string;
  text: string;
  timestamp: string;
  reactions: ChatReaction[];
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  kind: 'dispatch' | 'resolved' | 'points' | 'sos';
  at: string;
  read: boolean;
}
