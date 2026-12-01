import React from 'react';
import { Link } from 'react-router-dom';
import { HeartIcon as HeartOutline, BookmarkIcon as BookmarkOutline, ChatBubbleLeftIcon, EyeIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolid, BookmarkIcon as BookmarkSolid } from '@heroicons/react/24/solid';
import { VideoItem, videosApi } from '../../services/videosApi';
import { Avatar } from '../../components/ui/Avatar';

interface VideoCardProps {
  video: VideoItem;
  onUpdate?: (updated: Partial<VideoItem>) => void;
}

export const VideoCard: React.FC<VideoCardProps> = ({ video, onUpdate }) => {
  const [isLiked, setIsLiked] = React.useState(video.isLiked || false);
  const [likesCount, setLikesCount] = React.useState(video.likesCount || 0);
  const [isBookmarked, setIsBookmarked] = React.useState(video.isBookmarked || false);

  const formatDuration = (secs: number) => {
    if (!secs) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const formatViews = (views: number) => {
    if (!views) return '0';
    if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M`;
    if (views >= 1000) return `${(views / 1000).toFixed(1)}k`;
    return `${views}`;
  };

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await videosApi.addReaction(video.id);
      setIsLiked(res.isLiked);
      setLikesCount(res.likesCount);
      if (onUpdate) onUpdate({ isLiked: res.isLiked, likesCount: res.likesCount });
    } catch {
      // Revert if unauthorized or failed
    }
  };

  const handleBookmark = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const res = await videosApi.toggleBookmark(video.id);
      setIsBookmarked(res.isBookmarked);
      if (onUpdate) onUpdate({ isBookmarked: res.isBookmarked });
    } catch {
      // Revert if unauthorized or failed
    }
  };

  return (
    <div className="group flex flex-col bg-white dark:bg-[#121212] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden hover:shadow-lg transition-all duration-200">
      {/* Video Thumbnail Link */}
      <Link to={`/videos/${video.id}`} className="relative aspect-video bg-slate-900 overflow-hidden block">
        {video.thumbnailUrl ? (
          <img
            src={video.thumbnailUrl}
            alt={video.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#101B36] to-[#1E3A8A] text-white/70 p-4 text-center">
            <span className="text-3xl mb-1">✝</span>
            <span className="text-xs font-semibold">{video.category}</span>
          </div>
        )}

        {/* Duration Badge */}
        {video.durationSeconds > 0 && (
          <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/75 text-white text-[11px] font-bold tracking-wider backdrop-blur-xs">
            {formatDuration(video.durationSeconds)}
          </span>
        )}

        {/* Category Pill */}
        <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-white/90 dark:bg-black/80 text-slate-800 dark:text-slate-200 text-[10px] font-bold uppercase tracking-wider backdrop-blur-xs shadow-sm">
          {video.category}
        </span>
      </Link>

      {/* Video Content */}
      <div className="p-3.5 flex flex-col flex-1">
        {/* Creator Info */}
        <div className="flex items-start gap-2.5 mb-2">
          <Avatar
            src={video.owner?.avatarUrl || undefined}
            name={video.owner?.displayName || video.owner?.username || 'Believer'}
            size="sm"
          />
          <div className="min-w-0 flex-1">
            <Link
              to={`/videos/${video.id}`}
              className="text-sm font-bold text-slate-900 dark:text-white line-clamp-2 hover:text-[#1d9bf0] transition-colors leading-snug"
            >
              {video.title}
            </Link>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              <span className="truncate">{video.owner?.displayName || video.owner?.username}</span>
              <span>•</span>
              <span className="flex items-center gap-0.5 whitespace-nowrap">
                <EyeIcon className="w-3.5 h-3.5 inline" /> {formatViews(video.viewsCount)}
              </span>
            </div>
          </div>
        </div>

        {/* Scripture Tag (if present) */}
        {video.scriptureRef && (
          <div className="mt-auto pt-2">
            <span className="inline-block px-2 py-0.5 rounded text-[11px] font-medium bg-blue-50 dark:bg-blue-950/40 text-[#1d9bf0]">
              📖 {video.scriptureRef}
            </span>
          </div>
        )}

        {/* Card Action Footer */}
        <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <button
              onClick={handleLike}
              className={`flex items-center gap-1 transition cursor-pointer ${
                isLiked ? 'text-rose-500 font-bold' : 'hover:text-rose-500'
              }`}
              title="Like"
            >
              {isLiked ? <HeartSolid className="w-4 h-4" /> : <HeartOutline className="w-4 h-4" />}
              <span>{likesCount}</span>
            </button>

            <Link
              to={`/videos/${video.id}#comments`}
              className="flex items-center gap-1 hover:text-[#1d9bf0] transition"
              title="Comments"
            >
              <ChatBubbleLeftIcon className="w-4 h-4" />
              <span>{video.commentsCount || 0}</span>
            </Link>
          </div>

          <button
            onClick={handleBookmark}
            className={`p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer ${
              isBookmarked ? 'text-[#1d9bf0]' : 'text-slate-400 hover:text-slate-600'
            }`}
            title={isBookmarked ? 'Saved to bookmarks' : 'Save video'}
          >
            {isBookmarked ? <BookmarkSolid className="w-4 h-4" /> : <BookmarkOutline className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};
