import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HomeIcon,
  UserGroupIcon,
  ChatBubbleLeftRightIcon,
  HandRaisedIcon,
  CalendarDaysIcon,
  SparklesIcon,
  UserCircleIcon,
  Cog6ToothIcon,
  EllipsisHorizontalIcon,
  ArrowRightOnRectangleIcon,
  PlusIcon,
  BookOpenIcon,
  BellIcon,
  VideoCameraIcon
} from '@heroicons/react/24/outline';
import {
  HomeIcon as HomeSolid,
  UserGroupIcon as UserGroupSolid,
  ChatBubbleLeftRightIcon as ChatBubbleSolid,
  HandRaisedIcon as HandRaisedSolid,
  CalendarDaysIcon as CalendarDaysSolid,
  SparklesIcon as SparklesSolid,
  UserCircleIcon as UserCircleSolid,
  Cog6ToothIcon as Cog6ToothSolid,
  BookOpenIcon as BookOpenSolid,
  BellIcon as BellSolid,
  VideoCameraIcon as VideoCameraSolid
} from '@heroicons/react/24/solid';
import { useStore } from '../../store/useStore';
import { Avatar } from '../ui/Avatar';
import { Button } from '../ui/Button';
import { DEMO_ACCOUNTS, IMAGES } from '../../data/mockData';

export const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, logout, login, isLoggedIn } = useStore();
  const [showAccountMenu, setShowAccountMenu] = useState(false);

  const navItems = [
    { to: '/', label: 'Home', icon: HomeIcon, activeIcon: HomeSolid },
    { to: '/videos', label: 'Videos', icon: VideoCameraIcon, activeIcon: VideoCameraSolid },
    { to: '/bible', label: 'Bible', icon: BookOpenIcon, activeIcon: BookOpenSolid },
    { to: '/notifications', label: 'Notifications', icon: BellIcon, activeIcon: BellSolid },
    { to: '/growth', label: 'Growth Hub', icon: BookOpenIcon, activeIcon: BookOpenSolid },
    { to: '/connect', label: 'Connect', icon: UserGroupIcon, activeIcon: UserGroupSolid },
    { to: '/cells', label: 'Cells', icon: UserGroupIcon, activeIcon: UserGroupSolid },
    { to: '/prayers', label: 'Prayer Wall', icon: HandRaisedIcon, activeIcon: HandRaisedSolid },
    { to: '/events', label: 'Events', icon: CalendarDaysIcon, activeIcon: CalendarDaysSolid },
    { to: '/messages', label: 'Messages', icon: ChatBubbleLeftRightIcon, activeIcon: ChatBubbleSolid },
    { to: '/ai', label: 'CellHub AI', icon: SparklesIcon, activeIcon: SparklesSolid },
    { to: '/profile', label: 'Profile', icon: UserCircleIcon, activeIcon: UserCircleSolid },
    { to: '/settings', label: 'Settings', icon: Cog6ToothIcon, activeIcon: Cog6ToothSolid }
  ];

  return (
    <aside className="hidden sm:flex flex-col justify-between sticky top-0 h-screen px-2 xl:px-4 py-3 w-[72px] xl:w-[260px] shrink-0 border-r border-slate-200 dark:border-slate-800 select-none z-20">
      <div className="flex flex-col items-center xl:items-start gap-1">
        {/* CellHub Brand */}
        <button
          onClick={() => navigate('/')}
          className="p-2 xl:px-3 xl:py-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors mb-2 flex items-center gap-3 cursor-pointer"
          aria-label="CellHub Home"
        >
          <img src={IMAGES.logo} className="w-8 h-8 rounded-xl object-contain" alt="CellHub" />
          <div className="hidden xl:flex flex-col items-start leading-tight">
            <span className="font-black text-lg tracking-tight text-slate-900 dark:text-white">CellHub</span>
            <span className="text-[10px] font-bold tracking-widest text-[#1d9bf0] uppercase">Youth Fellowship</span>
          </div>
        </button>

        {/* Navigation links */}
        <nav className="w-full space-y-1">
          {navItems.map((item) => {
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-4 px-3 py-3 rounded-full text-base font-semibold transition-colors cursor-pointer justify-center xl:justify-start ${
                    isActive
                      ? 'text-slate-900 dark:text-white font-bold bg-slate-100 dark:bg-slate-800/80'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                  }`
                }
              >
                {({ isActive }) => {
                  const IconComponent = isActive ? item.activeIcon : item.icon;
                  return (
                    <>
                      <div className="relative">
                        <IconComponent className="w-6 h-6 shrink-0" />
                        {item.to === '/notifications' && (
                          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#1d9bf0]" />
                        )}
                      </div>
                      <span className="hidden xl:inline">{item.label}</span>
                    </>
                  );
                }}
              </NavLink>
            );
          })}
        </nav>

        {/* Share Faith / Quick Post Action */}
        <div className="w-full mt-4">
          <Button
            onClick={() => {
              if (!isLoggedIn) {
                navigate('/login');
              } else {
                navigate('/');
              }
            }}
            className="w-full hidden xl:flex shadow-md bg-[#101B36] hover:bg-[#1A2B56] text-white"
          >
            Share Faith
          </Button>
          <button
            onClick={() => {
              if (!isLoggedIn) {
                navigate('/login');
              } else {
                navigate('/');
              }
            }}
            className="xl:hidden w-11 h-11 mx-auto rounded-full bg-[#101B36] text-white flex items-center justify-center hover:bg-[#1A2B56] transition shadow-md cursor-pointer"
            aria-label="New Post"
          >
            <PlusIcon className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* User Card & Switcher Popover */}
      <div className="relative">
        <AnimatePresence>
          {showAccountMenu && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.15 }}
              className="absolute bottom-16 left-0 xl:left-auto xl:w-64 w-56 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-2 z-30"
            >
              <div className="px-3 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                Switch Believer Account
              </div>
              {Object.keys(DEMO_ACCOUNTS).map((accKey) => {
                const acc = DEMO_ACCOUNTS[accKey];
                return (
                  <button
                    key={accKey}
                    onClick={() => {
                      login(accKey);
                      setShowAccountMenu(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer text-sm text-slate-800 dark:text-slate-200"
                  >
                    <Avatar src={acc.avatar} name={acc.name} size="sm" />
                    <div className="flex-1 truncate">
                      <div className="font-bold truncate text-slate-900 dark:text-white">{acc.name}</div>
                      <div className="text-xs text-slate-500 truncate">{acc.handle}</div>
                    </div>
                  </button>
                );
              })}
              <div className="h-px bg-slate-200 dark:bg-slate-800 my-1" />
              <button
                onClick={() => {
                  logout();
                  setShowAccountMenu(false);
                  navigate('/login');
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition text-sm font-semibold cursor-pointer"
              >
                <ArrowRightOnRectangleIcon className="w-5 h-5" />
                <span>Log out</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {isLoggedIn ? (
          <button
            onClick={() => setShowAccountMenu(!showAccountMenu)}
            className="w-full flex items-center justify-between p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Avatar src={currentUser.avatar} name={currentUser.name} size="md" />
              <div className="hidden xl:flex flex-col items-start text-left truncate leading-tight">
                <span className="font-bold text-sm text-slate-900 dark:text-white truncate">
                  {currentUser.name}
                </span>
                <span className="text-xs text-slate-500 truncate">{currentUser.handle}</span>
              </div>
            </div>
            <EllipsisHorizontalIcon className="hidden xl:block w-5 h-5 text-slate-500" />
          </button>
        ) : (
          <div className="w-full">
            <button
              onClick={() => navigate('/login')}
              className="w-full flex items-center justify-center xl:justify-start gap-3 p-3 rounded-full bg-[#101B36] hover:bg-[#1A2B56] text-white transition-all cursor-pointer font-bold text-sm shadow-md"
              title="Log in / Register"
            >
              <ArrowRightOnRectangleIcon className="w-5 h-5 shrink-0 rotate-180" />
              <span className="hidden xl:inline">Log in / Register</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};
