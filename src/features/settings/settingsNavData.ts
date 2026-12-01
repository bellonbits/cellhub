import React from 'react';
import {
  UserIcon,
  ShieldCheckIcon,
  LockClosedIcon,
  EyeIcon,
  ChatBubbleLeftRightIcon,
  AdjustmentsHorizontalIcon,
  BellIcon,
  UserGroupIcon,
  HeartIcon,
  SparklesIcon,
  PaintBrushIcon,
  KeyIcon,
  ArrowDownTrayIcon,
  QuestionMarkCircleIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';

export interface SettingsCategoryItem {
  id: string;
  path: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const SETTINGS_CATEGORIES: SettingsCategoryItem[] = [
  {
    id: 'account',
    path: '/settings/account',
    title: 'Your account',
    description: 'See information about your account, username, email, phone, and password.',
    icon: UserIcon
  },
  {
    id: 'security',
    path: '/settings/security',
    title: 'Security',
    description: 'Manage 2FA, active sessions, devices, login history, and security alerts.',
    icon: ShieldCheckIcon
  },
  {
    id: 'privacy',
    path: '/settings/privacy',
    title: 'Privacy and safety',
    description: 'Manage private account, profile visibility, blocked, and muted users.',
    icon: LockClosedIcon
  },
  {
    id: 'audience',
    path: '/settings/audience',
    title: 'Audience and visibility',
    description: 'Manage who can view your posts, follow you, and see online status.',
    icon: EyeIcon
  },
  {
    id: 'messages',
    path: '/settings/messages',
    title: 'Direct messages',
    description: 'Manage who can message you, message requests, and read receipts.',
    icon: ChatBubbleLeftRightIcon
  },
  {
    id: 'content',
    path: '/settings/content',
    title: 'Content preferences',
    description: 'Christian content categories, muted words, and video autoplay.',
    icon: AdjustmentsHorizontalIcon
  },
  {
    id: 'notifications',
    path: '/settings/notifications',
    title: 'Notifications',
    description: 'Select the kinds of prayer, comment, reaction, and cell notifications you receive.',
    icon: BellIcon
  },
  {
    id: 'communities',
    path: '/settings/communities',
    title: 'Communities and cells',
    description: 'Membership visibility, invitations, and fellowship cell alerts.',
    icon: UserGroupIcon
  },
  {
    id: 'spiritual',
    path: '/settings/spiritual',
    title: 'Prayer and spiritual life',
    description: 'Prayer request visibility, answered prayers, private journal, and reminders.',
    icon: HeartIcon
  },
  {
    id: 'accessibility',
    path: '/settings/accessibility',
    title: 'Accessibility',
    description: 'Manage reduced motion, screen reader support, text scaling, and captions.',
    icon: SparklesIcon
  },
  {
    id: 'display',
    path: '/settings/display',
    title: 'Display',
    description: 'Manage light, dim, and dark themes, accent colors, and font sizing.',
    icon: PaintBrushIcon
  },
  {
    id: 'permissions',
    path: '/settings/permissions',
    title: 'Data and permissions',
    description: 'Manage camera, microphone, photos, location, and data usage permissions.',
    icon: KeyIcon
  },
  {
    id: 'data',
    path: '/settings/data',
    title: 'Your data',
    description: 'Download personal data, export reading journal, and review account activity.',
    icon: ArrowDownTrayIcon
  },
  {
    id: 'help',
    path: '/settings/help',
    title: 'Help and support',
    description: 'Help centre, contact support team, report a problem, and safety guidelines.',
    icon: QuestionMarkCircleIcon
  },
  {
    id: 'about',
    path: '/settings/about',
    title: 'About CELLHUB',
    description: 'Terms of service, privacy policy, version information, and acknowledgements.',
    icon: InformationCircleIcon
  }
];
