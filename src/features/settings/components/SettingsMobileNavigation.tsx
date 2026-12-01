import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MagnifyingGlassIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { SETTINGS_CATEGORIES } from '../settingsNavData';

export const SettingsMobileNavigation: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const filteredCategories = SETTINGS_CATEGORIES.filter(
    (c) =>
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      {/* Mobile Header */}
      <div className="sticky top-0 z-20 bg-white/90 dark:bg-black/90 backdrop-blur-md px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
          Settings
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Manage your account and preferences
        </p>

        {/* Search Input */}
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

      {/* Categories List */}
      <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
        {filteredCategories.map((cat) => {
          const Icon = cat.icon;
          return (
            <div
              key={cat.id}
              onClick={() => navigate(cat.path)}
              className="flex items-center justify-between p-4 active:bg-slate-50 dark:active:bg-slate-900/60 cursor-pointer transition"
            >
              <div className="flex items-center gap-3.5 min-w-0 pr-2">
                <div className="p-2 rounded-2xl bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                    {cat.title}
                  </h3>
                  <p className="text-xs text-slate-400 dark:text-slate-500 truncate mt-0.5">
                    {cat.description}
                  </p>
                </div>
              </div>

              <ChevronRightIcon className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0" />
            </div>
          );
        })}

        {filteredCategories.length === 0 && (
          <div className="py-16 px-4 text-center text-xs text-slate-400">
            No settings found matching "{searchQuery}"
          </div>
        )}
      </div>
    </div>
  );
};
