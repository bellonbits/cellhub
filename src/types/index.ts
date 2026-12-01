export type ThemeMode = 'light' | 'dim' | 'dark';

export type VerificationType =
  | 'identity'
  | 'church'
  | 'organization'
  | 'cell_leader'
  | 'pastor'
  | 'official';

export type AchievementType =
  | 'prayer'
  | 'bible_study'
  | 'community'
  | 'encouragement'
  | 'consistency'
  | 'faith'
  | 'worship'
  | 'spiritual_growth';

export interface UserProfile {
  name: string;
  handle: string;
  bio: string;
  location: string;
  website: string;
  joined: string;
  birthDate?: string;
  born?: string;
  following: number;
  followers: number;
  verified: boolean;
  verificationType?: VerificationType;
  achievements?: Array<{
    type: AchievementType;
    title?: string;
    description?: string;
  }>;
  avatar: string;
  banner: string;
  role?: string;
  church?: string;
  cell?: string;
}

export interface Post {
  id: string;
  author: string;
  handle: string;
  avatar: string;
  time: string;
  content: string;
  category: 'Testimony' | 'Prayer Request' | 'Scripture' | 'Cell Group' | 'General' | string;
  likes: number;
  liked?: boolean;
  replies: number;
  prayers: number;
  prayed?: boolean;
  shares?: number;
  shared?: boolean;
  reposted?: boolean;
  repostedBy?: string;
  bookmarked?: boolean;
  verified?: boolean;
  verificationType?: VerificationType;
  image?: string;
  scriptureRef?: string;
  audience?: 'public' | 'cell' | 'prayer_partners';
  comments?: PostComment[];
}

export interface PostComment {
  id: string;
  author: string;
  handle: string;
  avatar: string;
  content: string;
  time: string;
  likes?: number;
}

export interface PrayerRequest {
  id: string;
  author: string;
  handle: string;
  avatar: string;
  title: string;
  content: string;
  category: 'Healing' | 'Spiritual Growth' | 'Family' | 'Studies & Career' | 'Campus Outreach' | 'Mission' | string;
  prayerCount: number;
  prayedByMe: boolean;
  isPrivate?: boolean;
  isAnonymous?: boolean;
  time: string;
  updates?: string[];
  comments?: PostComment[];
}

export interface CellMeeting {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  agenda: string;
  isUpcoming: boolean;
  attendeesCount: number;
}

export interface CellMember {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  role: 'Leader' | 'Assistant Leader' | 'Member' | 'Worship Lead';
  joinedDate: string;
}

export interface CellStudyMaterial {
  id: string;
  title: string;
  passage: string;
  questions: string[];
  notes: string;
}

export interface CellAnnouncement {
  id: string;
  author: string;
  date: string;
  content: string;
}

export interface CellGroup {
  id: string;
  name: string;
  category: string;
  leader: string;
  leaderHandle: string;
  members: number;
  schedule: string;
  location: string;
  description: string;
  cover: string;
  isJoined?: boolean;
  isPrivate?: boolean;
  topics?: string[];
  meetings?: CellMeeting[];
  membersList?: CellMember[];
  studies?: CellStudyMaterial[];
  announcements?: CellAnnouncement[];
}

export interface PrayerPartner {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  bio: string;
  location: string;
  growthFocus: string;
  mutualCells: number;
  connectionStatus: 'none' | 'pending' | 'connected';
  interests?: string[];
  availability?: string;
}

export interface ChatMessage {
  id: string;
  from: 'me' | 'them';
  text: string;
  time: string;
  reaction?: string;
  replyTo?: string;
}

export interface ChatConversation {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  lastMessage: string;
  time: string;
  unread: number;
  online?: boolean;
  messages: ChatMessage[];
}

export interface EventItem {
  id: string;
  title: string;
  type: string;
  date: string;
  time: string;
  location: string;
  attendees: number;
  isRsvp?: boolean;
  cover?: string;
  description: string;
  organizer?: string;
  agenda?: string[];
  attendeesList?: { name: string; handle: string; avatar: string }[];
}

export interface NotificationItem {
  id: string;
  type: 'like' | 'prayer' | 'reply' | 'repost' | 'connect' | 'cell_invite';
  actorName: string;
  actorHandle: string;
  actorAvatar: string;
  summary: string;
  time: string;
  read: boolean;
  targetId?: string;
  targetUrl?: string;
}

export interface Devotional {
  id: string;
  title: string;
  scripture: string;
  scriptureText: string;
  content: string;
  author: string;
  authorAvatar?: string;
  date: string;
  reflectionQuestions: string[];
  prayer: string;
  saved?: boolean;
  image?: string;
  readTime?: string;
}

export interface BibleVerseNote {
  id: string;
  reference: string;
  book: string;
  chapter: number;
  verse: number;
  verseText?: string;
  note: string;
  author: string;
  handle: string;
  avatar: string;
  date: string;
  tag?: 'Reflection' | 'Prayer' | 'Sermon Note' | 'Fellowship Insight' | 'Question';
  isPrivate?: boolean;
}

export interface ReadingPlan {
  id: string;
  title: string;
  theme: string;
  days: number;
  completedDays: number[];
  description: string;
  cover: string;
}

export interface JournalEntry {
  id: string;
  title: string;
  passage?: string;
  content: string;
  date: string;
  tags: string[];
  image?: string;
  author?: string;
  authorAvatar?: string;
  authorRole?: string;
  readTime?: string;
  subtitle?: string;
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  time: string;
  model?: string;
  isLiked?: boolean;
  isSaved?: boolean;
}

export interface AiChatSession {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: AiChatMessage[];
}
