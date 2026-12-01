import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { VideoCameraIcon, ChevronRightIcon, PlayIcon } from '@heroicons/react/24/solid';
import { VideoItem, videosApi } from '../../services/videosApi';

export const VideoFeedPreview: React.FC = () => {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    videosApi
      .getFeed({ limit: 6 })
      .then((res) => setVideos(res.items || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (!loading && videos.length === 0) {
    return null;
  }

  return (
    <div className="py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-black/40">
      <div className="px-4 sm:px-5 flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-[#101B36] text-white flex items-center justify-center">
            <VideoCameraIcon className="w-3.5 h-3.5" />
          </div>
          <span className="text-xs font-black tracking-wide uppercase text-slate-800 dark:text-slate-200">
            Fellowship Videos
          </span>
        </div>
        <Link
          to="/videos"
          className="text-xs font-bold text-[#1d9bf0] hover:underline flex items-center gap-0.5"
        >
          See all <ChevronRightIcon className="w-3 h-3" />
        </Link>
      </div>

      <div className="flex gap-3 overflow-x-auto px-4 sm:px-5 pb-2 no-scrollbar">
        {loading
          ? [...Array(4)].map((_, i) => (
              <div
                key={i}
                className="w-44 shrink-0 aspect-[9/16] max-h-56 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse"
              />
            ))
          : videos.map((video) => (
              <Link
                key={video.id}
                to={`/videos/${video.id}`}
                className="group relative w-40 shrink-0 aspect-[9/16] max-h-52 rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition block"
              >
                {video.thumbnailUrl ? (
                  <img
                    src={video.thumbnailUrl}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-b from-[#101B36] to-[#1E3A8A] flex items-center justify-center text-white/50">
                    <span className="text-2xl">✝</span>
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-2.5 flex flex-col justify-end text-white">
                  <div className="w-6 h-6 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center mb-1 group-hover:bg-[#1d9bf0] transition">
                    <PlayIcon className="w-3 h-3 text-white ml-0.5" />
                  </div>
                  <h4 className="text-xs font-bold line-clamp-2 leading-tight drop-shadow-xs">
                    {video.title}
                  </h4>
                  <span className="text-[10px] text-white/70 truncate mt-0.5">
                    {video.owner?.displayName || video.owner?.username}
                  </span>
                </div>
              </Link>
            ))}
      </div>
    </div>
  );
};
