import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { MagnifyingGlassIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { SETTINGS_CATEGORIES } from '../settingsNavData';

export const SettingsSidebar: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();

  const filteredCategories = SETTINGS_CATEGORIES.filter(
    (c) =>
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-white dark:bg-black border-r border-slate-200 dark:border-slate-800">
      {/* Top Header */}
      <div className="sticky top-0 z-10 bg-white/90 dark:bg-black/90 backdrop-blur-md px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Settings
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Manage your Christian fellowship account and preferences
        </p>

        {/* Search Bar */}
        <div className="relative mt-3">
          <MagnifyingGlassIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Settings"
            className="w-full pl-9 pr-4 py-2 rounded-full text-xs bg-slate-100 dark:bg-slate-900 border border-transparent focus:border-[#1d9bf0] focus:bg-white dark:focus:bg-slate-950 outline-none transition placeholder:text-slate-400 text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Navigable Categories List */}
      <nav className="flex-1 overflow-y-auto divide-y divide-slate-100/60 dark:divide-slate-800/40">
        {filteredCategories.map((cat) => {
          const Icon = cat.icon;
          const isActive =
            location.pathname === cat.path ||
            (cat.id === 'account' && location.pathname === '/settings');

          return (
            <NavLink
              key={cat.id}
              to={cat.path}
              className={`flex items-center justify-between p-3.5 sm:p-4 transition group cursor-pointer relative ${
                isActive
                  ? 'bg-slate-100/80 dark:bg-slate-900/80'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-900/40'
              }`}
            >
              {isActive && (
                <div className="absolute right-0 top-0 bottom-0 w-1 bg-[#1d9bf0] rounded-l" />
              )}
              <div className="flex items-center gap-3.5 min-w-0 pr-2">
                <div
                  className={`p-2 rounded-2xl transition ${
                    isActive
                      ? 'bg-[#1d9bf0]/10 text-[#1d9bf0]'
                      : 'text-slate-500 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white group-hover:bg-slate-100 dark:group-hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                </div>
                <div className="min-w-0">
                  <div
                    className={`text-sm font-bold truncate ${
                      isActive
                        ? 'text-slate-900 dark:text-white'
                        : 'text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {cat.title}
                  </div>
                  <div className="text-xs text-slate-400 dark:text-slate-500 truncate mt-0.5">
                    {cat.description}
                  </div>
                </div>
              </div>

              <ChevronRightIcon
                className={`w-4 h-4 shrink-0 transition ${
                  isActive
                    ? 'text-slate-900 dark:text-white font-bold'
                    : 'text-slate-300 dark:text-slate-600 group-hover:text-slate-500'
                }`}
              />
            </NavLink>
          );
        })}

        {filteredCategories.length === 0 && (
          <div className="py-12 px-4 text-center text-xs text-slate-400">
            No settings found matching "{searchQuery}"
          </div>
        )}
      </nav>
    </div>
  );
};
