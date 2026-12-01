import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  XMarkIcon,
  HomeIcon,
  VideoCameraIcon,
  BookOpenIcon,
  BellIcon,
  UserGroupIcon,
  HandRaisedIcon,
  CalendarDaysIcon,
  ChatBubbleLeftRightIcon,
  SparklesIcon,
  UserCircleIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  SunIcon,
  MoonIcon,
  PencilSquareIcon
} from '@heroicons/react/24/outline';
import {
  HomeIcon as HomeSolid,
  VideoCameraIcon as VideoCameraSolid,
  BookOpenIcon as BookOpenSolid,
  BellIcon as BellSolid,
  UserGroupIcon as UserGroupSolid,
  HandRaisedIcon as HandRaisedSolid,
  CalendarDaysIcon as CalendarDaysSolid,
  ChatBubbleLeftRightIcon as ChatBubbleSolid,
  SparklesIcon as SparklesSolid,
  UserCircleIcon as UserCircleSolid,
  Cog6ToothIcon as Cog6ToothSolid
} from '@heroicons/react/24/solid';
import { useStore } from '../../store/useStore';
import { Avatar } from '../ui/Avatar';
import { VerificationBadge } from '../badges/VerificationBadge';

export const MobileDrawer: React.FC = () => {
  const navigate = useNavigate();
  const {
    mobileMenuOpen,
    setMobileMenuOpen,
    currentUser,
    isLoggedIn,
    logout,
    theme,
    setTheme,
    notifications
  } = useStore();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const navItems = [
    { to: '/', label: 'Home', icon: HomeIcon, activeIcon: HomeSolid },
    { to: '/videos', label: 'Videos', icon: VideoCameraIcon, activeIcon: VideoCameraSolid },
    { to: '/bible', label: 'Bible', icon: BookOpenIcon, activeIcon: BookOpenSolid },
    { to: '/notifications', label: 'Notifications', icon: BellIcon, activeIcon: BellSolid, badge: unreadCount },
    { to: '/growth', label: 'Growth Hub', icon: BookOpenIcon, activeIcon: BookOpenSolid },
    { to: '/connect', label: 'Connect', icon: UserGroupIcon, activeIcon: UserGroupSolid },
    { to: '/cells', label: 'Cells', icon: UserGroupIcon, activeIcon: UserGroupSolid },
    { to: '/prayers', label: 'Prayer Wall', icon: HandRaisedIcon, activeIcon: HandRaisedSolid },
    { to: '/events', label: 'Events', icon: CalendarDaysIcon, activeIcon: CalendarDaysSolid },
    { to: '/messages', label: 'Messages', icon: ChatBubbleLeftRightIcon, activeIcon: ChatBubbleSolid },
    { to: '/ai', label: 'CellHub AI', icon: SparklesIcon, activeIcon: SparklesSolid, tag: 'AI' },
    { to: '/profile', label: 'Profile', icon: UserCircleIcon, activeIcon: UserCircleSolid },
    { to: '/settings', label: 'Settings', icon: Cog6ToothIcon, activeIcon: Cog6ToothSolid }
  ];

  const handleNavClick = (to: string) => {
    setMobileMenuOpen(false);
    navigate(to);
  };

  return (
    <AnimatePresence>
      {mobileMenuOpen && (
        <div className="sm:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs cursor-pointer"
            aria-label="Close menu"
          />

          {/* Drawer content */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 260 }}
            className="relative w-[300px] max-w-[85vw] h-full bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col justify-between overflow-hidden z-10"
          >
            {/* Header & User Info */}
            <div className="p-4 border-b border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <img src="/logo.png" alt="CellHub" className="w-7 h-7 object-contain" />
                  <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">
                    CellHub
                  </span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
                  aria-label="Close menu"
                >
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>

              {isLoggedIn ? (
                <div
                  onClick={() => handleNavClick('/profile')}
                  className="cursor-pointer group hover:opacity-90 transition"
                >
                  <div className="flex items-center gap-3">
                    <Avatar src={currentUser.avatar} name={currentUser.name} size="md" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 font-bold text-sm text-slate-900 dark:text-white truncate">
                        <span>{currentUser.name}</span>
                        {currentUser.verified && <VerificationBadge type={currentUser.verificationType || 'identity'} size="xs" />}
                      </div>
                      <div className="text-xs text-slate-500 truncate">{currentUser.handle}</div>
                    </div>
                  </div>

                  {/* Followers & Following Stats */}
                  <div className="flex items-center gap-4 text-xs mt-3 text-slate-600 dark:text-slate-400">
                    <div>
                      <span className="font-extrabold text-slate-900 dark:text-white">{currentUser.following ?? 0}</span>{' '}
                      Following
                    </div>
                    <div>
                      <span className="font-extrabold text-slate-900 dark:text-white">{currentUser.followers ?? 0}</span>{' '}
                      Followers
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-2">
                  <p className="text-xs text-slate-500 mb-3">Join fellowship, cells and share testimonies.</p>
                  <button
                    onClick={() => handleNavClick('/login')}
                    className="w-full py-2 px-4 rounded-full bg-[#101B36] hover:bg-[#1A2B56] text-white text-xs font-bold shadow-sm transition"
                  >
                    Log in or Register
                  </button>
                </div>
              )}
            </div>

            {/* Complete Navigation List */}
            <div className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                      isActive
                        ? 'bg-slate-100 dark:bg-slate-900 text-[#1d9bf0] font-bold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900/50'
                    }`
                  }
                >
                  {({ isActive }) => {
                    const IconComponent = isActive ? item.activeIcon : item.icon;
                    return (
                      <>
                        <div className="flex items-center gap-3.5">
                          <IconComponent className={`w-5 h-5 shrink-0 ${isActive ? 'text-[#1d9bf0]' : 'text-slate-500 dark:text-slate-400'}`} />
                          <span>{item.label}</span>
                        </div>
                        {Boolean(item.badge && item.badge > 0) && (
                          <span className="px-2 py-0.5 text-[10px] font-bold bg-[#1d9bf0] text-white rounded-full">
                            {item.badge}
                          </span>
                        )}
                        {item.tag && (
                          <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300 rounded">
                            {item.tag}
                          </span>
                        )}
                      </>
                    );
                  }}
                </NavLink>
              ))}

              {/* Share Faith Action Button */}
              <div className="pt-2 px-2">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    if (!isLoggedIn) {
                      navigate('/login');
                    } else {
                      navigate('/');
                      setTimeout(() => {
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }, 100);
                    }
                  }}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#101B36] hover:bg-[#1A2B56] text-white font-bold text-xs shadow-md transition"
                >
                  <PencilSquareIcon className="w-4 h-4" />
                  <span>Share Faith</span>
                </button>
              </div>
            </div>

            {/* Footer: Theme & Account Actions */}
            <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 flex items-center justify-between">
              <button
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                {theme === 'dark' ? (
                  <>
                    <SunIcon className="w-4 h-4 text-amber-400" />
                    <span>Light</span>
                  </>
                ) : (
                  <>
                    <MoonIcon className="w-4 h-4 text-slate-600" />
                    <span>Dark</span>
                  </>
                )}
              </button>

              {isLoggedIn && (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                    navigate('/login');
                  }}
                  className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 px-3 py-1.5 rounded-full hover:bg-rose-50 dark:hover:bg-rose-950/20 transition cursor-pointer"
                >
                  <ArrowRightOnRectangleIcon className="w-4 h-4" />
                  <span>Log out</span>
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
