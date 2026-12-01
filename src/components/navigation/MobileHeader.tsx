import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Cog6ToothIcon, MagnifyingGlassIcon, BellIcon, Bars3Icon } from '@heroicons/react/24/outline';
import { useStore } from '../../store/useStore';
import { Avatar } from '../ui/Avatar';
import { IMAGES } from '../../data/mockData';
import { NotificationPopup } from '../notifications/NotificationPopup';

export const MobileHeader: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, notifications, isLoggedIn, setMobileMenuOpen } = useStore();
  const [showNotificationPopup, setShowNotificationPopup] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="sm:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-2.5 bg-white/90 dark:bg-black/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 relative">
      <div className="flex items-center gap-2">
        {isLoggedIn ? (
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="cursor-pointer relative active:scale-95 transition"
            aria-label="Open navigation menu"
          >
            <Avatar src={currentUser.avatar} name={currentUser.name} size="sm" />
          </button>
        ) : (
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition cursor-pointer"
            aria-label="Open menu"
          >
            <Bars3Icon className="w-6 h-6" />
          </button>
        )}
      </div>

      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 cursor-pointer"
        aria-label="CellHub Home"
      >
        <img src={IMAGES.logo} className="w-7 h-7 rounded-lg object-contain" alt="CellHub" />
        <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">CellHub</span>
      </button>

      <div className="flex items-center gap-1">
        <button
          onClick={() => navigate('/search')}
          className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 cursor-pointer"
          aria-label="Search"
        >
          <MagnifyingGlassIcon className="w-5 h-5" />
        </button>
        <button
          onClick={() => setShowNotificationPopup(!showNotificationPopup)}
          className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 cursor-pointer relative"
          aria-label="Notifications"
        >
          <BellIcon className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#1d9bf0]" />
          )}
        </button>
        <button
          onClick={() => navigate('/settings')}
          className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 cursor-pointer"
          aria-label="Settings"
        >
          <Cog6ToothIcon className="w-5 h-5" />
        </button>
      </div>

      {/* Notification Pop-up */}
      <NotificationPopup
        isOpen={showNotificationPopup}
        onClose={() => setShowNotificationPopup(false)}
      />
    </header>
  );
};
