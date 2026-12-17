// ============================================================
// PlayMatch — domain types (frontend only)
// ============================================================

export type Role = 'player' | 'team_manager' | 'stadium_owner' | 'admin';

export const CITIES = [
  'Tunis',
  'Ariana',
  'Ben Arous',
  'Manouba',
  'Sousse',
  'Sfax',
  'Monastir',
  'Hammamet',
  'Nabeul',
] as const;
export type City = (typeof CITIES)[number];

export const POSITIONS = ['GK', 'DEF', 'MID', 'FWD'] as const;
export type Position = (typeof POSITIONS)[number];

export const SKILL_LEVELS = ['beginner', 'intermediate', 'advanced', 'pro'] as const;
export type SkillLevel = (typeof SKILL_LEVELS)[number];

export const FORMATS = ['5v5', '7v7', '11v11'] as const;
export type Format = (typeof FORMATS)[number];

export const AVAILABILITIES = ['weekdays', 'evenings', 'weekends'] as const;
export type Availability = (typeof AVAILABILITIES)[number];

export type PreferredFoot = 'left' | 'right' | 'both';
export type PlanId = 'free' | 'player_pro' | 'stadium_pro';

export interface User {
  id: string;
  email: string;
  /** Demo only — NEVER store plain passwords in a real application. */
  password: string;
  name: string;
  role: Role;
  avatar: string;
  city: City;
  phone: string;
  active: boolean;
  /** Linked player profile (players & team managers) */
  playerId?: string;
  planId: PlanId;
  planRenewsAt?: string;
  createdAt: string;
}

export interface Player {
  id: string;
  userId?: string;
  name: string;
  avatar: string;
  position: Position;
  secondaryPosition?: Position;
  city: City;
  level: SkillLevel;
  rating: number; // 0-5
  matchesPlayed: number;
  wins: number;
  goals: number;
  assists: number;
  preferredFoot: PreferredFoot;
  age: number;
  height: number; // cm
  bio: string;
  availability: Availability[];
  formats: Format[];
  available: boolean;
  teamIds: string[];
  joinedAt: string;
}

export type TeamRequestType = 'invite' | 'request';
export type RequestStatus = 'pending' | 'accepted' | 'rejected';

export interface TeamRequest {
  id: string;
  playerId: string;
  type: TeamRequestType;
  status: RequestStatus;
  message?: string;
  createdAt: string;
}

export interface Team {
  id: string;
  name: string;
  shortName: string;
  color: string;
  logo?: string;
  cover: string;
  city: City;
  level: SkillLevel;
  format: Format;
  /** User id of the manager */
  managerId: string;
  captainId?: string;
  memberIds: string[]; // player ids
  description: string;
  founded: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  recruiting: boolean;
  missingPositions: Position[];
  requests: TeamRequest[];
  createdAt: string;
}

export type ChallengeStatus = 'pending' | 'accepted' | 'rejected' | 'played';
export interface Challenge {
  id: string;
  fromTeamId: string;
  toTeamId: string;
  date: string; // ISO
  stadiumId?: string;
  message: string;
  status: ChallengeStatus;
  result?: { home: number; away: number };
  createdAt: string;
}

export const FACILITIES = [
  'parking',
  'showers',
  'lockers',
  'cafeteria',
  'lighting',
  'wifi',
  'firstAid',
  'equipment',
  'stands',
  'prayerRoom',
] as const;
export type Facility = (typeof FACILITIES)[number];

export type ListingStatus = 'approved' | 'pending' | 'rejected';

export interface Stadium {
  id: string;
  ownerId: string; // user id
  name: string;
  city: City;
  address: string;
  description: string;
  images: string[];
  rating: number;
  reviewsCount: number;
  facilities: Facility[];
  openingHour: number; // 0-23
  closingHour: number; // 1-24
  phone: string;
  status: ListingStatus;
  cancellationHours: number;
  featured?: boolean;
  lat?: number;
  lng?: number;
  createdAt: string;
}

export type Surface = 'synthetic' | 'natural' | 'indoor';

export interface BlockedSlot {
  date: string; // yyyy-MM-dd
  hour: number;
}

export interface Pitch {
  id: string;
  stadiumId: string;
  name: string;
  format: Format;
  surface: Surface;
  pricePerHour: number; // TND
  peakPricePerHour: number; // TND (18h+)
  covered: boolean;
  active: boolean;
  blockedSlots: BlockedSlot[];
}

export type MatchStatus = 'open' | 'full' | 'cancelled' | 'completed';
export type MatchVisibility = 'public' | 'request';

export interface JoinRequest {
  id: string;
  playerId: string;
  status: RequestStatus;
  message?: string;
  createdAt: string;
}

export interface Match {
  id: string;
  title: string;
  image: string;
  organizerId: string; // player id
  teamId?: string;
  stadiumId: string;
  pitchId?: string;
  city: City;
  date: string; // ISO datetime
  durationMin: number;
  format: Format;
  level: SkillLevel;
  maxPlayers: number;
  participantIds: string[]; // player ids
  requiredPositions: Position[];
  pricePerPlayer: number;
  status: MatchStatus;
  visibility: MatchVisibility;
  description: string;
  requests: JoinRequest[];
  invitedIds: string[];
  result?: { scoreA: number; scoreB: number; winnerIds: string[] };
  createdAt: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'rejected' | 'completed';

export interface Booking {
  id: string;
  reference: string;
  stadiumId: string;
  pitchId: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  date: string; // yyyy-MM-dd
  hour: number; // start hour
  duration: number; // hours
  totalPrice: number;
  status: BookingStatus;
  notes?: string;
  createdAt: string;
}

export type ReviewTarget = 'stadium' | 'player' | 'team';
export interface Review {
  id: string;
  targetType: ReviewTarget;
  targetId: string;
  userId?: string;
  authorName: string;
  authorAvatar: string;
  rating: number;
  comment: string;
  reply?: string;
  hidden?: boolean;
  createdAt: string;
}

export type NotificationType =
  | 'match'
  | 'booking'
  | 'team'
  | 'message'
  | 'subscription'
  | 'system'
  | 'review';

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  link?: string;
  /** When present, UI renders t(i18n.title, i18n.vars) instead of the raw title/message. */
  i18n?: { title: string; message: string; vars?: Record<string, string | number> };
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  from: 'me' | 'them';
  text: string;
  createdAt: string;
  read: boolean;
}

export interface Conversation {
  id: string;
  userId: string; // owner of the inbox
  contactName: string;
  contactAvatar: string;
  contactRole?: string;
  contactPlayerId?: string;
  messages: ChatMessage[];
  updatedAt: string;
}

export interface SubscriptionPlan {
  id: PlanId;
  name: string;
  price: number; // TND / month
  audience: 'all' | 'player' | 'stadium';
  features: string[]; // i18n keys or plain text
  limits: { matchesPerMonth: number | null; teams: number | null; pitches: number | null };
  highlighted?: boolean;
  active: boolean;
}

export type SubscriptionAction = 'start' | 'upgrade' | 'downgrade' | 'renew' | 'cancel';
export interface SubscriptionEvent {
  id: string;
  userId: string;
  planId: PlanId;
  previousPlanId?: PlanId;
  action: SubscriptionAction;
  amount: number;
  createdAt: string;
}

export type PaymentStatus = 'succeeded' | 'refunded' | 'failed';
export interface Payment {
  id: string;
  reference: string;
  userId: string;
  amount: number;
  description: string;
  method: 'card' | 'd17' | 'flouci';
  status: PaymentStatus;
  /** Always true: all payments in PlayMatch are simulated. */
  simulated: true;
  createdAt: string;
}

export type ReportStatus = 'open' | 'resolved' | 'dismissed';
export interface Report {
  id: string;
  targetType: 'player' | 'match' | 'stadium' | 'team' | 'review';
  targetId: string;
  targetName: string;
  reason: string;
  details: string;
  reporterName: string;
  status: ReportStatus;
  createdAt: string;
}

export interface Activity {
  id: string;
  userId: string;
  kind: 'match' | 'booking' | 'team' | 'subscription' | 'profile' | 'review';
  text: string;
  createdAt: string;
}

export interface Favorites {
  matches: string[];
  players: string[];
  teams: string[];
  stadiums: string[];
}

export interface UserSettings {
  emailNotifications: boolean;
  pushNotifications: boolean;
  matchReminders: boolean;
  publicProfile: boolean;
  showPhone: boolean;
}

export interface PlatformSettings {
  platformName: string;
  supportEmail: string;
  commissionRate: number;
  maintenanceMode: boolean;
  allowRegistrations: boolean;
  requireStadiumApproval: boolean;
}

export interface Database {
  version: number;
  users: User[];
  players: Player[];
  teams: Team[];
  challenges: Challenge[];
  stadiums: Stadium[];
  pitches: Pitch[];
  matches: Match[];
  bookings: Booking[];
  reviews: Review[];
  notifications: AppNotification[];
  conversations: Conversation[];
  plans: SubscriptionPlan[];
  subscriptionEvents: SubscriptionEvent[];
  payments: Payment[];
  reports: Report[];
  activities: Activity[];
  favorites: Record<string, Favorites>; // by user id
  settings: Record<string, UserSettings>; // by user id
  platform: PlatformSettings;
}

/** Standard result returned by every service call. */
export type ServiceResult<T = void> =
  | { ok: true; data: T }
  | { ok: false; error: string };
