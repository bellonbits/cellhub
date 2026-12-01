import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  VideoCameraIcon,
  PlusIcon,
  SparklesIcon,
  BookmarkIcon,
  UserGroupIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';
import { VideoItem, videosApi } from '../../services/videosApi';
import { VideoCard } from './VideoCard';
import { useStore } from '../../store/useStore';

const CATEGORIES = [
  'All',
  'Worship & Music',
  'Testimonies',
  'Sermons & Teachings',
  'Youth Fellowship',
  'Prayer & Devotion',
  'Bible Study',
];

export const VideoFeed: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = (searchParams.get('tab') as 'discover' | 'following' | 'my' | 'saved') || 'discover';
  const activeCategory = searchParams.get('category') || 'All';

  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [authRequired, setAuthRequired] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);

  const { isLoggedIn } = useStore();

  const fetchVideos = async (cursor?: string) => {
    try {
      if (cursor) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setError(null);
      }

      if ((activeTab === 'my' || activeTab === 'saved') && !isLoggedIn) {
        setVideos([]);
        setLoading(false);
        return;
      }

      let res;
      if (activeTab === 'my') {
        res = await videosApi.getMyVideos({ cursor, limit: 12 });
      } else if (activeTab === 'saved') {
        res = await videosApi.getSavedVideos({ cursor, limit: 12 });
      } else if (activeTab === 'following') {
        res = await videosApi.getFeed({
          type: 'following',
          category: activeCategory,
          cursor,
          limit: 12,
        });
      } else {
        res = await videosApi.getFeed({
          type: 'discover',
          category: activeCategory,
          cursor,
          limit: 12,
        });
      }

      if (cursor) {
        setVideos((prev) => [...prev, ...res.items]);
      } else {
        setVideos(res.items);
      }
      setNextCursor(res.nextCursor);
    } catch (err: any) {
      const isAuthErr =
        err?.status === 401 ||
        err?.statusCode === 401 ||
        err?.code === 'UNAUTHORIZED' ||
        err?.message?.toLowerCase().includes('authentication') ||
        err?.message?.toLowerCase().includes('session') ||
        err?.message?.toLowerCase().includes('unauthorized');

      if (isAuthErr || activeTab === 'my' || activeTab === 'saved') {
        setAuthRequired(true);
        setError(null);
      } else {
        setError(err?.message || 'Failed to load videos. Please check your connection.');
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, [activeTab, activeCategory]);

  const handleTabChange = (tab: string) => {
    setAuthRequired(false);
    setError(null);
    const params = new URLSearchParams(searchParams);
    params.set('tab', tab);
    setSearchParams(params);
  };

  const handleCategoryChange = (cat: string) => {
    const params = new URLSearchParams(searchParams);
    if (cat === 'All') {
      params.delete('category');
    } else {
      params.set('category', cat);
    }
    setSearchParams(params);
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-5">
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-3 pb-3 sm:pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="min-w-0 flex-1">
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <VideoCameraIcon className="w-6 h-6 text-[#1d9bf0] shrink-0" />
            <span className="truncate">CellHub Videos</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1 sm:line-clamp-none">
            Uplifting Christian testimonies, worship, sermons, and youth fellowship moments.
          </p>
        </div>

        <Link
          to="/videos/upload"
          className="shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full bg-[#101B36] hover:bg-[#1A2B56] text-white text-xs sm:text-sm font-bold shadow-xs transition cursor-pointer"
        >
          <PlusIcon className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Share Video</span>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-slate-200 dark:border-slate-800 overflow-x-auto no-scrollbar">
        <button
          onClick={() => handleTabChange('discover')}
          className={`px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'discover'
              ? 'border-[#1d9bf0] text-[#1d9bf0]'
              : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <SparklesIcon className="w-4 h-4" /> Discover
        </button>

        {isLoggedIn && (
          <>
            <button
              onClick={() => handleTabChange('following')}
              className={`px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'following'
                  ? 'border-[#1d9bf0] text-[#1d9bf0]'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <UserGroupIcon className="w-4 h-4" /> Following
            </button>

            <button
              onClick={() => handleTabChange('my')}
              className={`px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'my'
                  ? 'border-[#1d9bf0] text-[#1d9bf0]'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <VideoCameraIcon className="w-4 h-4" /> My Uploads
            </button>

            <button
              onClick={() => handleTabChange('saved')}
              className={`px-3 sm:px-4 py-2.5 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'saved'
                  ? 'border-[#1d9bf0] text-[#1d9bf0]'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BookmarkIcon className="w-4 h-4" /> Saved
            </button>
          </>
        )}
      </div>

      {/* Category Pills (Discover & Following) - Single horizontal scrollable row */}
      {['discover', 'following'].includes(activeTab) && (
        <div className="flex items-center gap-1.5 sm:gap-2 py-2.5 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`shrink-0 whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                activeCategory === cat
                  ? 'bg-[#101B36] text-white dark:bg-white dark:text-black shadow-xs font-bold'
                  : 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Video Content Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 mt-4">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="bg-slate-100 dark:bg-slate-800/50 rounded-2xl overflow-hidden animate-pulse aspect-video"
            />
          ))}
        </div>
      ) : ((activeTab === 'my' || activeTab === 'saved') && (!isLoggedIn || authRequired)) || (activeTab === 'following' && authRequired) ? (
        <div className="py-20 text-center flex flex-col items-center justify-center max-w-md mx-auto px-4">
          <div className="w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-950/40 text-[#1d9bf0] flex items-center justify-center mb-4">
            <VideoCameraIcon className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
            Sign in to view your {activeTab === 'saved' ? 'saved videos' : activeTab === 'following' ? 'followed creators' : 'uploads'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
            Connect with believers, share testimonies, and save uplifting messages.
          </p>
          <Link
            to="/login"
            className="px-6 py-2.5 rounded-full bg-[#101B36] hover:bg-[#1A2B56] text-white text-xs font-bold shadow-md transition cursor-pointer"
          >
            Log In or Sign Up
          </Link>
        </div>
      ) : error ? (
        <div className="py-16 text-center">
          <p className="text-sm text-rose-500 mb-3">{error}</p>
          <button
            onClick={() => fetchVideos()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold transition cursor-pointer"
          >
            <ArrowPathIcon className="w-4 h-4" /> Try Again
          </button>
        </div>
      ) : videos.length === 0 ? (
        <div className="py-10 sm:py-16 text-center flex flex-col items-center justify-center max-w-md mx-auto">
          <div className="w-14 h-14 rounded-full bg-blue-50 dark:bg-blue-950/40 text-[#1d9bf0] flex items-center justify-center mb-3">
            <VideoCameraIcon className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
            {activeTab === 'saved'
              ? 'No saved videos yet'
              : activeTab === 'my'
              ? 'You haven’t posted any videos yet'
              : 'No videos found in this category'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
            {activeTab === 'saved'
              ? 'Save inspiring testimonies and sermons to rewatch them anytime.'
              : 'Share what God has done in your life and encourage fellow Christian youth.'}
          </p>
          <Link
            to="/videos/upload"
            className="px-5 py-2.5 rounded-full bg-[#101B36] hover:bg-[#1A2B56] text-white text-xs font-bold shadow-md transition cursor-pointer"
          >
            Upload First Video
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 mt-4">
            {videos.map((video) => (
              <VideoCard
                key={video.id}
                video={video}
                onUpdate={(updated) => {
                  setVideos((prev) =>
                    prev.map((v) => (v.id === video.id ? { ...v, ...updated } : v)),
                  );
                }}
              />
            ))}
          </div>

          {/* Load More Button */}
          {nextCursor && (
            <div className="mt-10 text-center">
              <button
                onClick={() => fetchVideos(nextCursor)}
                disabled={loadingMore}
                className="px-6 py-2.5 rounded-full border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold transition disabled:opacity-50 cursor-pointer"
              >
                {loadingMore ? 'Loading more...' : 'Load More Videos'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
