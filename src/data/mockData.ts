import {
  UserProfile,
  Post,
  CellGroup,
  PrayerPartner,
  ChatConversation,
  EventItem,
  NotificationItem,
  Devotional,
  ReadingPlan,
  JournalEntry,
  BibleVerseNote
} from '../types';

export const IMAGES = {
  avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
  banner: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1600&q=80',
  logo: '/logo.png',
  cellStudy: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
  worship: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=80',
  campus: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
  bibleCoffee: 'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?auto=format&fit=crop&w=1200&q=80',
  outreach: 'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=80'
};

export const GUEST_USER: UserProfile = {
  name: 'Guest Believer',
  handle: '@guest',
  bio: 'Sign in or register to join fellowship, share testimonies, and connect with cells.',
  location: '',
  website: '',
  joined: '',
  following: 0,
  followers: 0,
  verified: false,
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80',
  banner: ''
};

export const INITIAL_USER: UserProfile = {
  name: 'Peter Gatitu',
  handle: '@gatitudev',
  bio: 'Data Engineer & Youth Fellowship Leader. Passionate about marketplace discipleship, Christian tech ethics, and building strong cell communities.',
  location: 'Nairobi, Kenya',
  website: 'https://gatitudev.netlify.app',
  joined: 'October 2022',
  birthDate: '2001-11-10',
  born: 'November 10',
  following: 0,
  followers: 0,
  verified: true,
  avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
  banner: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1600&q=80',
  role: 'Fellowship Lead',
  church: 'CITAM Valley Road',
  cell: 'Nairobi Young Professionals'
};

export const DEMO_ACCOUNTS: Record<string, UserProfile> = {
  gatitudev: INITIAL_USER,
};

// ==========================================
// ALL MOCK DATA COLLECTIONS CLEARED
// Live data is populated through user actions & backend APIs
// ==========================================
export const INITIAL_POSTS: Post[] = [];
export const INITIAL_CELLS: CellGroup[] = [];
export const INITIAL_PRAYER_PARTNERS: PrayerPartner[] = [];
export const INITIAL_CHATS: ChatConversation[] = [];
export const INITIAL_EVENTS: EventItem[] = [];
export const INITIAL_NOTIFICATIONS: NotificationItem[] = [];
export const INITIAL_DEVOTIONALS: Devotional[] = [];
export const INITIAL_READING_PLANS: ReadingPlan[] = [];
export const INITIAL_JOURNAL: JournalEntry[] = [];
export const INITIAL_BIBLE_NOTES: BibleVerseNote[] = [];
