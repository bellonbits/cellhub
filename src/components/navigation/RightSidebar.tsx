import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MagnifyingGlassIcon,
  SparklesIcon,
  CalendarDaysIcon,
  UserGroupIcon,
  XMarkIcon,
  BookOpenIcon,
  ChatBubbleLeftRightIcon,
  HandRaisedIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';
import { useStore } from '../../store/useStore';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { triggerPrayerBurst } from '../../lib/animeAnimations';

export const RightSidebar: React.FC = () => {
  const navigate = useNavigate();
  const { cells, events, toggleJoinCell } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const displayCells = cells.slice(0, 3);
  const displayEvents = events.slice(0, 3);

  return (
    <aside className="hidden lg:block w-[350px] shrink-0 sticky top-0 h-screen overflow-y-auto no-scrollbar select-none pb-20">
      {/* Sticky Full-Width Header Search Container */}
      <div className="sticky top-0 z-30 bg-white/95 dark:bg-black/95 backdrop-blur-md px-4 pt-3 pb-3 transition-all">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (searchTerm.trim()) {
              setIsFocused(false);
              navigate(`/search?q=${encodeURIComponent(searchTerm.trim())}`);
            }
          }}
          className="relative flex items-center group"
        >
          <MagnifyingGlassIcon className="absolute left-3.5 w-5 h-5 text-slate-400 group-focus-within:text-[#1d9bf0] transition-colors pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search scripture, cells, believers..."
            className="w-full pl-11 pr-10 py-2.5 rounded-full text-sm bg-slate-100/90 hover:bg-slate-200/80 dark:bg-slate-800/90 dark:hover:bg-slate-750 border border-slate-200/60 dark:border-slate-700/60 focus:bg-white dark:focus:bg-slate-900 focus:border-[#1d9bf0] focus:ring-2 focus:ring-[#1d9bf0]/20 focus:outline-none transition-all placeholder:text-slate-400 text-slate-900 dark:text-slate-100 shadow-2xs"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-3 p-1 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600 transition cursor-pointer"
              aria-label="Clear search"
            >
              <XMarkIcon className="w-3.5 h-3.5" />
            </button>
          )}
        </form>

        {/* Quick Jump Dropdown when focused */}
        {isFocused && (
          <div className="absolute left-4 right-4 top-full mt-2 p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl z-50 space-y-2">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-2">
              {searchTerm.trim() ? `Search for "${searchTerm}"` : 'Quick Jump'}
            </div>
            {searchTerm.trim() ? (
              <div className="space-y-1">
                <button
                  type="button"
                  onMouseDown={() => navigate(`/search?q=${encodeURIComponent(searchTerm)}`)}
                  className="w-full flex items-center justify-between p-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
                >
                  <span className="truncate">Search all for &ldquo;{searchTerm}&rdquo;</span>
                  <ArrowRightIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </button>
                <button
                  type="button"
                  onMouseDown={() => navigate(`/bible?q=${encodeURIComponent(searchTerm)}`)}
                  className="w-full flex items-center gap-2.5 p-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  <BookOpenIcon className="w-4 h-4 text-amber-500 shrink-0" />
                  <span className="truncate">Search scripture for &ldquo;{searchTerm}&rdquo;</span>
                </button>
              </div>
            ) : (
              <div className="space-y-1">
                <button
                  type="button"
                  onMouseDown={() => navigate('/bible')}
                  className="w-full flex items-center gap-2.5 p-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  <BookOpenIcon className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>Read Scripture & Versions</span>
                </button>
                <button
                  type="button"
                  onMouseDown={() => navigate('/cells')}
                  className="w-full flex items-center gap-2.5 p-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  <UserGroupIcon className="w-4 h-4 text-[#1d9bf0] shrink-0" />
                  <span>Active Fellowship Cells</span>
                </button>
                <button
                  type="button"
                  onMouseDown={() => navigate('/prayers')}
                  className="w-full flex items-center gap-2.5 p-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  <HandRaisedIcon className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Prayer Requests & Wall</span>
                </button>
                <button
                  type="button"
                  onMouseDown={() => navigate('/ai')}
                  className="w-full flex items-center gap-2.5 p-2 rounded-xl text-left hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  <SparklesIcon className="w-4 h-4 text-[#E8B96A] shrink-0" />
                  <span>Ask CellHub AI Assistant</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Cards List with proper top spacing */}
      <div className="px-4 pt-3 space-y-4">
        {/* Faith Companion AI Card (Rich Solid Dark Navy) */}
        <div className="rounded-2xl p-5 bg-[#101B36] bg-gradient-to-br from-[#101B36] via-[#142245] to-[#1E2D52] border border-[#233562] shadow-lg text-white space-y-3">
          <div className="flex items-center gap-2 text-[#E8B96A] text-xs font-black uppercase tracking-wider">
            <SparklesIcon className="w-4 h-4" />
            <span>Faith Companion</span>
          </div>
          <div>
            <h4 className="font-extrabold text-base text-white">Need a verse or prayer prompt?</h4>
            <p className="text-xs text-slate-200 leading-relaxed mt-1">
              Ask our AI companion for Scripture guidance, sermon notes, and prayer themes.
            </p>
          </div>
          <Button
            onClick={() => navigate('/ai')}
            variant="secondary"
            size="sm"
            className="w-full rounded-full bg-white text-[#101B36] hover:bg-slate-100 font-black shadow-sm cursor-pointer"
          >
            Ask CellHub AI
          </Button>
        </div>

      {/* Active Cells Nearby Card (Glassmorphic) */}
      <div className="p-4 space-y-3 rounded-2xl bg-white/65 dark:bg-slate-900/65 backdrop-blur-xl backdrop-saturate-150 border border-white/70 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.25)]">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200/50 dark:border-white/10">
          <div className="flex items-center gap-2">
            <UserGroupIcon className="w-4 h-4 text-[#1d9bf0]" />
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">Active Cells Nearby</h4>
          </div>
          <button
            onClick={() => navigate('/cells')}
            className="text-xs font-semibold text-[#1d9bf0] hover:underline cursor-pointer"
          >
            View all
          </button>
        </div>

        <div className="space-y-3">
          {displayCells.map((cell) => (
            <div key={cell.id} className="flex items-center justify-between gap-2 p-1.5 rounded-xl hover:bg-white/50 dark:hover:bg-white/5 transition">
              <div
                onClick={() => navigate(`/cells/${cell.id}`)}
                className="truncate cursor-pointer group flex-1 min-w-0"
              >
                <div className="font-bold text-sm text-slate-900 dark:text-white truncate group-hover:text-[#1d9bf0] transition">{cell.name}</div>
                <div className="text-xs text-slate-500 truncate">{cell.schedule}</div>
                <div className="text-[11px] text-slate-400">{cell.members} members</div>
              </div>
              <Button
                variant={cell.isJoined ? 'outline' : 'primary'}
                size="sm"
                onClick={(e) => {
                  if (!cell.isJoined) triggerPrayerBurst(e.currentTarget);
                  toggleJoinCell(cell.id);
                }}
                className="shrink-0 rounded-full text-xs py-1 px-3"
              >
                {cell.isJoined ? 'Joined' : 'Join'}
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Upcoming Outreach & Events (Glassmorphic) */}
      <div className="p-4 space-y-3 rounded-2xl bg-white/65 dark:bg-slate-900/65 backdrop-blur-xl backdrop-saturate-150 border border-white/70 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.25)]">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200/50 dark:border-white/10">
          <div className="flex items-center gap-2">
            <CalendarDaysIcon className="w-4 h-4 text-emerald-500" />
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">Upcoming Gatherings</h4>
          </div>
          <button
            onClick={() => navigate('/events')}
            className="text-xs font-semibold text-[#1d9bf0] hover:underline cursor-pointer"
          >
            All events
          </button>
        </div>

        <div className="space-y-3">
          {displayEvents.map((evt) => (
            <div
              key={evt.id}
              onClick={() => navigate(`/events/${evt.id}`)}
              className="p-2 rounded-xl hover:bg-white/50 dark:hover:bg-white/5 cursor-pointer transition space-y-1"
            >
              <div className="font-semibold text-xs text-slate-900 dark:text-white hover:text-[#1d9bf0] transition">
                {evt.title}
              </div>
              <div className="text-[11px] text-slate-500">{evt.date}</div>
              <div className="text-[11px] text-slate-400 truncate">{evt.location}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Scripture & Fellowship Focus (Glassmorphic) */}
      <div className="p-4 space-y-3 rounded-2xl bg-white/65 dark:bg-slate-900/65 backdrop-blur-xl backdrop-saturate-150 border border-white/70 dark:border-white/10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_8px_30px_rgb(0,0,0,0.25)]">
        <div className="flex items-center justify-between pb-2 border-b border-slate-200/50 dark:border-white/10">
          <div className="flex items-center gap-2">
            <BookOpenIcon className="w-4 h-4 text-amber-500" />
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">Daily Scripture Word</h4>
          </div>
          <button
            onClick={() => navigate('/bible')}
            className="text-xs font-semibold text-[#1d9bf0] hover:underline cursor-pointer"
          >
            Read
          </button>
        </div>
        <div className="text-xs text-slate-700 dark:text-slate-300 italic leading-relaxed">
          &ldquo;For God so loved the world, that he gave his one and only Son, that whoever believes in him should not perish, but have eternal life.&rdquo;
        </div>
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span>John 3:16 (WEB)</span>
          <button
            onClick={() => navigate('/bible')}
            className="inline-flex items-center gap-1 text-[#1d9bf0] hover:underline font-semibold"
          >
            <ChatBubbleLeftRightIcon className="w-3.5 h-3.5" />
            <span>View Thoughts</span>
          </button>
        </div>
      </div>

        {/* Footer Info */}
        <footer className="px-2 text-xs text-slate-400 space-y-1 leading-relaxed">
          <div className="flex flex-wrap gap-x-2 gap-y-1">
            <a href="#" onClick={(e) => { e.preventDefault(); navigate('/guidelines'); }} className="hover:underline">Terms</a>
            <span>·</span>
            <a href="#" onClick={(e) => { e.preventDefault(); navigate('/privacy'); }} className="hover:underline">Privacy</a>
            <span>·</span>
            <a href="#" onClick={(e) => { e.preventDefault(); navigate('/safety'); }} className="hover:underline">Safety</a>
            <span>·</span>
            <a href="#" onClick={(e) => { e.preventDefault(); navigate('/settings'); }} className="hover:underline">Settings</a>
          </div>
          <div>&copy; 2026 CellHub Christian Platform</div>
        </footer>
      </div>
    </aside>
  );
};
