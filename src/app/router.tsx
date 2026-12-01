import React from 'react';
import { createBrowserRouter, Navigate, useRouteError } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout';
import { FeedPage } from '../features/feed/FeedPage';
import { PostDetailPage } from '../features/feed/PostDetailPage';
import { BiblePage } from '../features/bible/BiblePage';
import { AuthPage } from '../features/auth/AuthPage';
import { CellsPage } from '../features/communities/CellsPage';
import { CellDetailPage } from '../features/communities/CellDetailPage';
import { PrayerWallPage } from '../features/prayer/PrayerWallPage';
import { PrayerDetailPage } from '../features/prayer/PrayerDetailPage';
import { ConnectPage } from '../features/prayer-partners/ConnectPage';
import { PrayerPartnerDetailPage } from '../features/prayer-partners/PrayerPartnerDetailPage';
import { MessagesPage } from '../features/messaging/MessagesPage';
import { EventsPage } from '../features/events/EventsPage';
import { EventDetailPage } from '../features/events/EventDetailPage';
import { GrowthPage } from '../features/growth/GrowthPage';
import { DevotionalDetailPage } from '../features/growth/DevotionalDetailPage';
import { JournalPage } from '../features/growth/JournalPage';
import { NotificationsPage } from '../features/notifications/NotificationsPage';
import { SearchPage } from '../features/search/SearchPage';
import { CellHubAIPage } from '../features/companion/CellHubAIPage';
import { ProfilePage } from '../features/profile/ProfilePage';
import { SettingsPage } from '../features/settings/SettingsPage';
import { AccountSettings } from '../features/settings/categories/AccountSettings';
import { SecuritySettings } from '../features/settings/categories/SecuritySettings';
import { PrivacySettings } from '../features/settings/categories/PrivacySettings';
import { AudienceSettings } from '../features/settings/categories/AudienceSettings';
import { MessagesSettings } from '../features/settings/categories/MessagesSettings';
import { ContentSettings } from '../features/settings/categories/ContentSettings';
import { NotificationsSettings } from '../features/settings/categories/NotificationsSettings';
import { CommunitiesSettings } from '../features/settings/categories/CommunitiesSettings';
import { SpiritualLifeSettings } from '../features/settings/categories/SpiritualLifeSettings';
import { AccessibilitySettings } from '../features/settings/categories/AccessibilitySettings';
import { DisplaySettings } from '../features/settings/categories/DisplaySettings';
import { PermissionsSettings } from '../features/settings/categories/PermissionsSettings';
import { YourDataSettings } from '../features/settings/categories/YourDataSettings';
import { HelpSettings } from '../features/settings/categories/HelpSettings';
import { AboutSettings } from '../features/settings/categories/AboutSettings';
import { GuidelinesPage } from '../features/info/GuidelinesPage';
import { SafetyPage } from '../features/info/SafetyPage';
import { PrivacyPage } from '../features/info/PrivacyPage';
import { VideoFeed } from '../features/videos/VideoFeed';
import { VideoUploadPage } from '../features/videos/VideoUploadPage';
import { VideoDetailPage } from '../features/videos/VideoDetailPage';
import { useStore } from '../store/useStore';

const RootErrorBoundary: React.FC = () => {
  const error = useRouteError() as any;
  return (
    <div className="min-h-screen bg-white dark:bg-black text-slate-900 dark:text-white flex flex-col items-center justify-center p-6 text-center">
      <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4 text-[#101B36] dark:text-white font-bold text-2xl">
        ✝
      </div>
      <h2 className="text-2xl font-bold mb-2">CellHub Fellowship</h2>
      <p className="text-sm text-slate-500 max-w-md mb-6">
        {error?.statusText || error?.message || 'Something went wrong while rendering this view.'}
      </p>
      <div className="flex items-center gap-3">
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-2.5 rounded-full bg-[#101B36] hover:bg-[#1A2B56] text-white text-sm font-bold shadow-md transition cursor-pointer"
        >
          Refresh Page
        </button>
        <button
          onClick={() => (window.location.href = '/')}
          className="px-6 py-2.5 rounded-full border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-bold transition cursor-pointer"
        >
          Return Home
        </button>
      </div>
    </div>
  );
};

const AppRouteGuard: React.FC = () => {
  return <AppLayout />;
};

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <AuthPage />,
    errorElement: <RootErrorBoundary />
  },
  {
    path: '/',
    element: <AppRouteGuard />,
    errorElement: <RootErrorBoundary />,
    children: [
      {
        index: true,
        element: <FeedPage />
      },
      {
        path: 'bible',
        element: <BiblePage />
      },
      {
        path: 'videos',
        element: <VideoFeed />
      },
      {
        path: 'videos/following',
        element: <Navigate to="/videos?tab=following" replace />
      },
      {
        path: 'videos/upload',
        element: <VideoUploadPage />
      },
      {
        path: 'videos/saved',
        element: <Navigate to="/videos?tab=saved" replace />
      },
      {
        path: 'videos/my-videos',
        element: <Navigate to="/videos?tab=my" replace />
      },
      {
        path: 'videos/:videoId',
        element: <VideoDetailPage />
      },
      {
        path: 'posts/:postId',
        element: <PostDetailPage />
      },
      {
        path: 'cells',
        element: <CellsPage />
      },
      {
        path: 'cells/:cellId',
        element: <CellDetailPage />
      },
      {
        path: 'prayers',
        element: <PrayerWallPage />
      },
      {
        path: 'prayer/:requestId',
        element: <PrayerDetailPage />
      },
      {
        path: 'prayers/:requestId',
        element: <PrayerDetailPage />
      },
      {
        path: 'connect',
        element: <ConnectPage />
      },
      {
        path: 'prayer-partners',
        element: <ConnectPage />
      },
      {
        path: 'prayer-partners/:partnerId',
        element: <PrayerPartnerDetailPage />
      },
      {
        path: 'events',
        element: <EventsPage />
      },
      {
        path: 'events/:eventId',
        element: <EventDetailPage />
      },
      {
        path: 'growth',
        element: <GrowthPage />
      },
      {
        path: 'growth/devotionals/:devotionalId',
        element: <DevotionalDetailPage />
      },
      {
        path: 'growth/journal',
        element: <JournalPage />
      },
      {
        path: 'notifications',
        element: <NotificationsPage />
      },
      {
        path: 'search',
        element: <SearchPage />
      },
      {
        path: 'messages',
        element: <MessagesPage />
      },
      {
        path: 'ai',
        element: <CellHubAIPage />
      },
      {
        path: 'profile',
        element: <ProfilePage />
      },
      {
        path: 'profile/:username',
        element: <ProfilePage />
      },
      {
        path: 'settings',
        element: <SettingsPage />,
        children: [
          { index: true, element: <AccountSettings /> },
          { path: 'account', element: <AccountSettings /> },
          { path: 'security', element: <SecuritySettings /> },
          { path: 'privacy', element: <PrivacySettings /> },
          { path: 'audience', element: <AudienceSettings /> },
          { path: 'messages', element: <MessagesSettings /> },
          { path: 'content', element: <ContentSettings /> },
          { path: 'notifications', element: <NotificationsSettings /> },
          { path: 'communities', element: <CommunitiesSettings /> },
          { path: 'spiritual', element: <SpiritualLifeSettings /> },
          { path: 'accessibility', element: <AccessibilitySettings /> },
          { path: 'display', element: <DisplaySettings /> },
          { path: 'permissions', element: <PermissionsSettings /> },
          { path: 'data', element: <YourDataSettings /> },
          { path: 'help', element: <HelpSettings /> },
          { path: 'about', element: <AboutSettings /> }
        ]
      },
      {
        path: 'guidelines',
        element: <GuidelinesPage />
      },
      {
        path: 'safety',
        element: <SafetyPage />
      },
      {
        path: 'privacy',
        element: <PrivacyPage />
      }
    ]
  },
  {
    path: '*',
    element: <Navigate to="/" replace />
  }
]);
