import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  HomeIcon,
  VideoCameraIcon,
  BookOpenIcon,
  SparklesIcon,
  UserGroupIcon,
  HandRaisedIcon,
  Bars3Icon
} from '@heroicons/react/24/outline';
import {
  HomeIcon as HomeSolid,
  VideoCameraIcon as VideoCameraSolid,
  BookOpenIcon as BookOpenSolid,
  SparklesIcon as SparklesSolid,
  UserGroupIcon as UserGroupSolid,
  HandRaisedIcon as HandRaisedSolid,
  Bars3Icon as Bars3Solid
} from '@heroicons/react/24/solid';
import { useStore } from '../../store/useStore';

export const MobileNav: React.FC = () => {
  const { toggleMobileMenu, mobileMenuOpen, notifications } = useStore();
  const unreadCount = notifications.filter((n) => !n.read).length;

  const items = [
    { to: '/', label: 'Home', icon: HomeIcon, activeIcon: HomeSolid },
    { to: '/videos', label: 'Videos', icon: VideoCameraIcon, activeIcon: VideoCameraSolid },
    { to: '/bible', label: 'Bible', icon: BookOpenIcon, activeIcon: BookOpenSolid },
    { to: '/ai', label: 'AI', icon: SparklesIcon, activeIcon: SparklesSolid },
    { to: '/cells', label: 'Cells', icon: UserGroupIcon, activeIcon: UserGroupSolid },
    { to: '/prayers', label: 'Prayers', icon: HandRaisedIcon, activeIcon: HandRaisedSolid }
  ];

  return (
    <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-black/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-safe">
      <div className="flex items-center justify-around py-1.5 px-1">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1 px-2 text-xs font-semibold transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#1d9bf0] font-bold'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`
            }
          >
            {({ isActive }) => {
              const Icon = isActive ? item.activeIcon : item.icon;
              return (
                <>
                  <Icon className="w-5 h-5" />
                  <span className="text-[10px] mt-0.5 leading-tight">{item.label}</span>
                </>
              );
            }}
          </NavLink>
        ))}

        {/* All Items Menu Drawer Toggle */}
        <button
          onClick={toggleMobileMenu}
          className={`flex flex-col items-center justify-center py-1 px-2 text-xs font-semibold transition-colors cursor-pointer relative ${
            mobileMenuOpen
              ? 'text-[#1d9bf0] font-bold'
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
          aria-label="Open full menu"
        >
          <div className="relative">
            <Bars3Icon className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#1d9bf0]" />
            )}
          </div>
          <span className="text-[10px] mt-0.5 leading-tight">Menu</span>
        </button>
      </div>
    </nav>
  );
};
