import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BellIcon,
  HandRaisedIcon,
  HeartIcon,
  UserGroupIcon,
  CheckIcon,
  CheckBadgeIcon,
  ArrowPathRoundedSquareIcon
} from '@heroicons/react/24/outline';
import { useStore } from '../../store/useStore';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';

export const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { notifications, markNotificationAsRead, markAllNotificationsAsRead, isLoggedIn } = useStore();
  const [filter, setFilter] = useState<'all' | 'unread' | 'prayer' | 'cells'>('all');

  const filtered = notifications.filter((n) => {
    if (filter === 'unread') return !n.read;
    if (filter === 'prayer') return n.type === 'prayer';
    if (filter === 'cells') return n.type === 'cell_invite';
    return true;
  });

  const handleProfileClick = (handle: string) => {
    navigate(`/profile/${handle.replace(/^@/, '')}`);
  };

  const getIconForType = (type: string) => {
    switch (type) {
      case 'prayer':
        return <HandRaisedIcon className="w-5 h-5 text-amber-500 shrink-0" />;
      case 'like':
        return <HeartIcon className="w-5 h-5 text-rose-500 shrink-0" />;
      case 'repost':
        return <ArrowPathRoundedSquareIcon className="w-5 h-5 text-emerald-500 shrink-0" />;
      case 'cell_invite':
        return <UserGroupIcon className="w-5 h-5 text-[#1d9bf0] shrink-0" />;
      default:
        return <BellIcon className="w-5 h-5 text-slate-500 shrink-0" />;
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center">
        <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4 text-[#101B36] dark:text-white">
          <BellIcon className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Sign in for Notifications</h2>
        <p className="text-sm text-slate-500 max-w-sm mt-1.5 mb-6">
          See who prayed for your requests, responded to cell discussions, and shared testimonies.
        </p>
        <button
          onClick={() => navigate('/login')}
          className="px-6 py-2.5 rounded-full bg-[#101B36] hover:bg-[#1A2B56] text-white font-bold text-sm shadow-md transition cursor-pointer"
        >
          Log in or Register
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Top Header */}
      <div className="sticky top-0 z-20 bg-white/90 dark:bg-black/90 backdrop-blur-md px-4 py-3 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="font-extrabold text-xl leading-tight text-slate-900 dark:text-white">
            Notifications
          </h1>
          <div className="text-xs text-slate-500 font-medium">Community interactions and prayer updates</div>
        </div>

        <button
          onClick={markAllNotificationsAsRead}
          className="text-xs font-bold text-[#1d9bf0] hover:underline cursor-pointer"
        >
          Mark all as read
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 px-4">
        {[
          { key: 'all', label: 'All' },
          { key: 'unread', label: 'Unread' },
          { key: 'prayer', label: 'Prayers' },
          { key: 'cells', label: 'Cells' }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key as any)}
            className={`py-3 px-4 text-xs sm:text-sm font-bold border-b-2 transition cursor-pointer ${
              filter === tab.key
                ? 'border-[#1d9bf0] text-[#1d9bf0]'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {filtered.map((item) => (
          <div
            key={item.id}
            onClick={() => markNotificationAsRead(item.id)}
            className={`p-4 sm:p-5 flex items-start gap-3.5 transition cursor-pointer hover:bg-slate-50/60 dark:hover:bg-slate-900/40 ${
              !item.read ? 'bg-[#1d9bf0]/5 dark:bg-[#1d9bf0]/10' : ''
            }`}
          >
            <div className="pt-0.5">{getIconForType(item.type)}</div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleProfileClick(item.actorHandle);
              }}
              className="shrink-0 cursor-pointer focus:outline-none rounded-full"
            >
              <Avatar src={item.actorAvatar} name={item.actorName} size="md" className="hover:ring-2 hover:ring-[#1d9bf0] transition" />
            </button>

            <div className="flex-1 min-w-0">
              <div className="text-sm text-slate-800 dark:text-slate-200 leading-snug">
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    handleProfileClick(item.actorHandle);
                  }}
                  className="font-bold text-slate-900 dark:text-white hover:underline cursor-pointer mr-1"
                >
                  {item.actorName}
                </span>
                <span>{item.summary}</span>
              </div>
              <div className="text-xs text-slate-400 mt-1">{item.time}</div>
            </div>

            {!item.read && (
              <span className="w-2.5 h-2.5 rounded-full bg-[#1d9bf0] shrink-0 self-center" />
            )}
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="p-12 text-center text-slate-400 text-sm">
            No notifications in this view.
          </div>
        )}
      </div>
    </div>
  );
};
