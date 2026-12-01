import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  MagnifyingGlassIcon,
  UserGroupIcon,
  HandRaisedIcon,
  CalendarDaysIcon,
  SparklesIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { useStore } from '../../store/useStore';
import { Avatar } from '../../components/ui/Avatar';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { DEMO_ACCOUNTS } from '../../data/mockData';
import { usersApi } from '../../services/usersApi';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialQuery = searchParams.get('q') || '';
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [activeTab, setActiveTab] = useState<'all' | 'people' | 'posts' | 'cells' | 'prayers'>('all');
  const [liveUsers, setLiveUsers] = useState<any[]>([]);

  const { posts, cells, prayerPartners } = useStore();

  useEffect(() => {
    const q = searchParams.get('q') || '';
    setSearchTerm(q);
  }, [searchParams]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams(searchTerm.trim() ? { q: searchTerm.trim() } : {});
  };

  const query = searchTerm.toLowerCase().trim();

  useEffect(() => {
    let active = true;
    if (query.length >= 2) {
      usersApi
        .searchUsers(query)
        .then((users) => {
          if (active) setLiveUsers(users);
        })
        .catch(() => {
          if (active) setLiveUsers([]);
        });
    } else {
      setLiveUsers([]);
    }
    return () => {
      active = false;
    };
  }, [query]);

  // Matched People (prefer live backend search results)
  const matchedPeople =
    query.length >= 2 && liveUsers.length > 0
      ? liveUsers.map((u) => ({
          name: u.displayName || u.username,
          handle: `@${u.username}`,
          avatar: u.avatarUrl,
          bio: u.church ? `Member at ${u.church}` : 'Fellowship member',
        }))
      : query
      ? Object.values(DEMO_ACCOUNTS).filter(
          (p) =>
            p.name.toLowerCase().includes(query) ||
            p.handle.toLowerCase().includes(query) ||
            p.bio.toLowerCase().includes(query) ||
            (p.church && p.church.toLowerCase().includes(query))
        )
      : Object.values(DEMO_ACCOUNTS);

  // Matched Posts
  const matchedPosts = query
    ? posts.filter(
        (p) =>
          p.content.toLowerCase().includes(query) ||
          p.author.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query) ||
          (p.scriptureRef && p.scriptureRef.toLowerCase().includes(query))
      )
    : posts;

  // Matched Cells
  const matchedCells = query
    ? cells.filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.category.toLowerCase().includes(query) ||
          c.description.toLowerCase().includes(query) ||
          c.location.toLowerCase().includes(query)
      )
    : cells;

  // Matched Prayers
  const matchedPrayers = matchedPosts.filter((p) => p.category === 'Prayer Request');

  return (
    <div className="min-h-screen">
      {/* Search Header */}
      <div className="sticky top-0 z-20 bg-white/90 dark:bg-black/90 backdrop-blur-md px-4 py-3 border-b border-slate-200 dark:border-slate-800">
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            aria-label="Back"
          >
            <ArrowLeftIcon className="w-5 h-5 text-slate-700 dark:text-slate-300" />
          </button>
          <div className="relative flex-1 flex items-center">
            <MagnifyingGlassIcon className="absolute left-3.5 w-5 h-5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search scripture, people, cells, prayer requests..."
              className="w-full pl-10 pr-9 py-2 rounded-full text-sm bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-[#1d9bf0] focus:bg-white dark:focus:bg-slate-900 focus:outline-none transition"
              autoFocus
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setSearchParams({});
                }}
                className="absolute right-3 p-1 rounded-full bg-slate-300 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-400 dark:hover:bg-slate-600 cursor-pointer"
                aria-label="Clear search"
              >
                <XMarkIcon className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </form>

        {/* Filter Tabs */}
        <div className="flex border-t border-slate-100 dark:border-slate-800 mt-2.5 pt-1 overflow-x-auto no-scrollbar">
          {[
            { key: 'all', label: 'All Results' },
            { key: 'people', label: `Believers (${matchedPeople.length})` },
            { key: 'cells', label: `Cells (${matchedCells.length})` },
            { key: 'prayers', label: `Prayers (${matchedPrayers.length})` },
            { key: 'posts', label: `Posts (${matchedPosts.length})` }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`py-2 px-3 text-xs font-bold border-b-2 whitespace-nowrap transition cursor-pointer ${
                activeTab === tab.key
                  ? 'border-[#1d9bf0] text-[#1d9bf0]'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results Body */}
      <div className="p-4 space-y-6">
        {/* PEOPLE SECTION */}
        {(activeTab === 'all' || activeTab === 'people') && matchedPeople.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider text-xs">
              Believers & Fellowship Leaders
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {matchedPeople.map((person) => (
                <div
                  key={person.handle}
                  onClick={() => navigate(`/profile/${person.handle.replace(/^@/, '')}`)}
                  className="flex items-center gap-3 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/40 transition cursor-pointer"
                >
                  <Avatar src={person.avatar} name={person.name} size="md" />
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm text-slate-900 dark:text-white truncate hover:underline">
                      {person.name}
                    </div>
                    <div className="text-xs text-slate-400 truncate">{person.handle}</div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 truncate mt-0.5">{person.bio}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CELLS SECTION */}
        {(activeTab === 'all' || activeTab === 'cells') && matchedCells.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider text-xs">
              Fellowship Cells
            </h3>
            <div className="space-y-3">
              {matchedCells.map((cell) => (
                <Card
                  key={cell.id}
                  onClick={() => navigate(`/cells/${cell.id}`)}
                  className="p-4 flex items-center justify-between gap-3 cursor-pointer hover:shadow-md transition"
                >
                  <div>
                    <Badge variant="primary" className="mb-1 text-[10px]">{cell.category}</Badge>
                    <h4 className="font-extrabold text-base text-slate-900 dark:text-white hover:text-[#1d9bf0] transition">
                      {cell.name}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">{cell.schedule} · {cell.location}</p>
                  </div>
                  <span className="text-xs font-bold text-[#1d9bf0] shrink-0 inline-flex items-center gap-1">
                    <span>View Cell</span>
                    <ArrowRightIcon className="w-3.5 h-3.5" />
                  </span>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* PRAYERS SECTION */}
        {(activeTab === 'all' || activeTab === 'prayers') && matchedPrayers.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider text-xs">
              Prayer Requests
            </h3>
            <div className="space-y-3">
              {matchedPrayers.map((prayer) => (
                <Card
                  key={prayer.id}
                  onClick={() => navigate(`/prayer/${prayer.id}`)}
                  className="p-4 space-y-2 cursor-pointer hover:shadow-md transition"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900 dark:text-white">{prayer.author}</span>
                    <Badge variant="warning">Prayer Request</Badge>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 line-clamp-2">
                    {prayer.content}
                  </p>
                  <div className="text-[11px] text-slate-400">{prayer.prayers} believers praying</div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* POSTS SECTION */}
        {(activeTab === 'all' || activeTab === 'posts') && matchedPosts.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white uppercase tracking-wider text-xs">
              Community Posts & Testimonies
            </h3>
            <div className="space-y-3">
              {matchedPosts.map((post) => (
                <Card
                  key={post.id}
                  onClick={() => navigate(`/posts/${post.id}`)}
                  className="p-4 space-y-2 cursor-pointer hover:shadow-md transition"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900 dark:text-white">{post.author} · {post.handle}</span>
                    <Badge variant="neutral">{post.category}</Badge>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 line-clamp-2">
                    {post.content}
                  </p>
                  <div className="text-[11px] text-slate-400">{post.likes} likes · {post.replies} replies</div>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
