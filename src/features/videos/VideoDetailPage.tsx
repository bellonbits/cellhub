import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  HeartIcon as HeartOutline,
  BookmarkIcon as BookmarkOutline,
  ShareIcon,
  FlagIcon,
  HandRaisedIcon,
  ArrowLeftIcon,
  PaperAirplaneIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';
import {
  HeartIcon as HeartSolid,
  BookmarkIcon as BookmarkSolid,
  HandRaisedIcon as HandRaisedSolid,
} from '@heroicons/react/24/solid';
import { VideoPlayer } from './VideoPlayer';
import { VideoShareModal } from './VideoShareModal';
import { VideoReportModal } from './VideoReportModal';
import { VideoItem, PlaybackInfo, VideoComment, videosApi } from '../../services/videosApi';
import { Avatar } from '../../components/ui/Avatar';
import { useStore } from '../../store/useStore';

export const VideoDetailPage: React.FC = () => {
  const { videoId } = useParams<{ videoId: string }>();
  const { isLoggedIn, currentUser, openAuthModal } = useStore();

  const [video, setVideo] = useState<VideoItem | null>(null);
  const [playback, setPlayback] = useState<PlaybackInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Interaction States
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [hasPrayed, setHasPrayed] = useState(false);

  // Modals
  const [showShareModal, setShowShareModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  // Comments
  const [comments, setComments] = useState<VideoComment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);

  useEffect(() => {
    if (!videoId) return;

    const loadVideoAndPlayback = async () => {
      try {
        setLoading(true);
        setError(null);

        const [videoData, playbackData, commentsData] = await Promise.all([
          videosApi.getVideoById(videoId),
          videosApi.getPlaybackInfo(videoId).catch(() => null),
          videosApi.getComments(videoId).catch(() => ({ items: [] })),
        ]);

        setVideo(videoData);
        setIsLiked(videoData.isLiked || false);
        setLikesCount(videoData.likesCount || 0);
        setIsBookmarked(videoData.isBookmarked || false);
        setPlayback(playbackData);
        setComments(commentsData.items || []);
      } catch (err: any) {
        setError(err?.message || 'Unable to load video. It may be private or undergoing moderation.');
      } finally {
        setLoading(false);
      }
    };

    loadVideoAndPlayback();
  }, [videoId]);

  const handleLike = async () => {
    if (!video) return;
    if (!isLoggedIn) {
      openAuthModal('You have to be logged in to like videos.');
      return;
    }
    try {
      const res = await videosApi.addReaction(video.id);
      setIsLiked(res.isLiked);
      setLikesCount(res.likesCount);
    } catch {
      // Ignore
    }
  };

  const handleBookmark = async () => {
    if (!video) return;
    if (!isLoggedIn) {
      openAuthModal('You have to be logged in to bookmark videos.');
      return;
    }
    try {
      const res = await videosApi.toggleBookmark(video.id);
      setIsBookmarked(res.isBookmarked);
    } catch {
      // Ignore
    }
  };

  const handlePrayForCreator = () => {
    if (!isLoggedIn) {
      openAuthModal('You have to be logged in to pray for creators.');
      return;
    }
    setHasPrayed(true);
  };

  const handleRecordView = async (duration: number, completed: boolean) => {
    if (!video) return;
    try {
      await videosApi.recordView(video.id, duration, completed);
    } catch {
      // Non-blocking
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!video || !newComment.trim()) return;
    if (!isLoggedIn) {
      openAuthModal('You have to be logged in to comment on videos.');
      return;
    }

    try {
      setSubmittingComment(true);
      setCommentError(null);
      const created = await videosApi.addComment(video.id, newComment.trim());
      setComments((prev) => [created, ...prev]);
      setNewComment('');
      setVideo((prev) => (prev ? { ...prev, commentsCount: (prev.commentsCount || 0) + 1 } : prev));
    } catch (err: any) {
      setCommentError(err?.message || 'Failed to post comment. Ensure content is respectful and edifying.');
    } finally {
      setSubmittingComment(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="bg-slate-200 dark:bg-slate-800 rounded-3xl aspect-video animate-pulse mb-6" />
        <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-lg w-2/3 animate-pulse mb-4" />
        <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/3 animate-pulse" />
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-500 flex items-center justify-center mx-auto mb-4">
          ✝
        </div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Video Unavailable</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">{error}</p>
        <Link
          to="/videos"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#101B36] text-white text-xs font-bold transition hover:bg-[#1A2B56]"
        >
          <ArrowLeftIcon className="w-4 h-4" /> Back to Videos
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Back button */}
      <Link
        to="/videos"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 mb-4 transition"
      >
        <ArrowLeftIcon className="w-4 h-4" /> All Videos
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Playback & Details Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Player */}
          {playback ? (
            <VideoPlayer
              src={playback.playbackUrl}
              poster={video.thumbnailUrl || undefined}
              title={video.title}
              captions={playback.captions}
              onView={handleRecordView}
            />
          ) : (
            <div className="rounded-2xl aspect-video bg-slate-900 flex flex-col items-center justify-center text-white p-6 text-center shadow-lg">
              <span className="text-3xl mb-2">⏳</span>
              <h3 className="text-sm font-bold">Video Stream Processing</h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm">
                This video is currently being transcoded and checked against Christian safety standards.
                It will be ready to stream shortly.
              </p>
            </div>
          )}

          {/* Video Metadata Header */}
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-[#1d9bf0] text-xs font-bold uppercase tracking-wider">
                {video.category}
              </span>
              {video.scriptureRef && (
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold">
                  📖 {video.scriptureRef}
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-tight">
              {video.title}
            </h1>

            <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-2">
              <span className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
                <EyeIcon className="w-4 h-4 text-[#1d9bf0]" /> {video.viewsCount.toLocaleString()} views
              </span>
              <span>•</span>
              <span>{new Date(video.createdAt).toLocaleDateString()}</span>
            </div>
          </div>

          {/* Action Interaction Bar */}
          <div className="flex items-center justify-between py-3 px-4 rounded-2xl bg-slate-50 dark:bg-[#151515] border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Like / Heart */}
              <button
                onClick={handleLike}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  isLiked
                    ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-500'
                    : 'hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {isLiked ? <HeartSolid className="w-4 h-4" /> : <HeartOutline className="w-4 h-4" />}
                <span>{likesCount}</span>
              </button>

              {/* Pray For Creator Button */}
              <button
                onClick={handlePrayForCreator}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  hasPrayed
                    ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-500'
                    : 'hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
                title="Send a silent prayer for this brother or sister"
              >
                {hasPrayed ? (
                  <HandRaisedSolid className="w-4 h-4" />
                ) : (
                  <HandRaisedIcon className="w-4 h-4" />
                )}
                <span>{hasPrayed ? 'Prayed 🙏' : 'Pray'}</span>
              </button>

              {/* Bookmark */}
              <button
                onClick={handleBookmark}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  isBookmarked
                    ? 'bg-blue-50 dark:bg-blue-950/40 text-[#1d9bf0]'
                    : 'hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {isBookmarked ? (
                  <BookmarkSolid className="w-4 h-4" />
                ) : (
                  <BookmarkOutline className="w-4 h-4" />
                )}
                <span>{isBookmarked ? 'Saved' : 'Save'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {/* Share */}
              <button
                onClick={() => setShowShareModal(true)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 transition cursor-pointer"
              >
                <ShareIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Share</span>
              </button>

              {/* Report */}
              <button
                onClick={() => setShowReportModal(true)}
                className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-rose-500 transition cursor-pointer"
                title="Report Video"
              >
                <FlagIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Video Description */}
          {video.description && (
            <div className="p-4 rounded-2xl bg-white dark:bg-[#121212] border border-slate-200 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
              {video.description}
            </div>
          )}

          {/* Comments Section */}
          <div id="comments" className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              Fellowship Comments ({comments.length})
            </h2>

            {/* Post Comment Input */}
            {isLoggedIn ? (
              <form onSubmit={handleAddComment} className="space-y-2">
                {commentError && (
                  <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-500 font-medium">
                    {commentError}
                  </div>
                )}
                <div className="flex items-start gap-3">
                  <Avatar
                    src={currentUser?.avatar}
                    name={currentUser?.name || 'You'}
                    size="sm"
                  />
                  <div className="flex-1 relative">
                    <textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Share an uplifting word, reflection, or prayer response..."
                      rows={2}
                      className="w-full px-3.5 py-2.5 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1d9bf0]"
                    />
                    <button
                      type="submit"
                      disabled={!newComment.trim() || submittingComment}
                      className="absolute right-2.5 bottom-3.5 p-1.5 rounded-full bg-[#101B36] text-white hover:bg-[#1A2B56] disabled:opacity-40 transition cursor-pointer"
                    >
                      <PaperAirplaneIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-center">
                <p className="text-xs text-slate-500 mb-2">Join the fellowship to post comments and prayers.</p>
                <Link
                  to="/login"
                  className="inline-block px-4 py-1.5 rounded-full bg-[#101B36] text-white text-xs font-bold hover:bg-[#1A2B56] transition"
                >
                  Log In / Sign Up
                </Link>
              </div>
            )}

            {/* Comments List */}
            <div className="space-y-3 pt-2">
              {comments.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">
                  Be the first to leave an encouraging prayer or reflection!
                </p>
              ) : (
                comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="p-3.5 rounded-2xl bg-white dark:bg-[#121212] border border-slate-100 dark:border-slate-800/80 space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <Avatar
                        src={comment.author?.avatarUrl || undefined}
                        name={comment.author?.displayName || comment.author?.username}
                        size="xs"
                      />
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {comment.author?.displayName || comment.author?.username}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-normal pl-7">
                      {comment.content}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Creator Info & Related Column */}
        <div className="space-y-6">
          {/* Creator Profile Card */}
          <div className="p-5 rounded-3xl bg-white dark:bg-[#121212] border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <Avatar
                src={video.owner?.avatarUrl || undefined}
                name={video.owner?.displayName || video.owner?.username}
                size="lg"
              />
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                  {video.owner?.displayName || video.owner?.username}
                </h3>
                <span className="text-xs text-slate-500">@{video.owner?.username}</span>
              </div>
            </div>

            {video.owner?.bio && (
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {video.owner.bio}
              </p>
            )}

            {/* Community or Cell Reference */}
            {(video.community || video.cell) && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 space-y-1">
                {video.community && (
                  <div className="text-xs text-slate-500">
                    Community:{' '}
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {video.community.name}
                    </span>
                  </div>
                )}
                {video.cell && (
                  <div className="text-xs text-slate-500">
                    Cell Group:{' '}
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {video.cell.name}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Spiritual Reflection Prompt */}
          <div className="p-5 rounded-3xl bg-gradient-to-br from-[#101B36] to-[#1E3A8A] text-white shadow-md space-y-3">
            <span className="text-2xl">✝</span>
            <h4 className="text-sm font-bold">Encouraged by this testimony?</h4>
            <p className="text-xs text-white/80 leading-relaxed">
              Share what God is doing in your own heart or cell group. Every testimony builds up the body
              of Christ!
            </p>
            <Link
              to="/videos/upload"
              className="inline-block px-4 py-2 rounded-full bg-white text-[#101B36] text-xs font-bold hover:bg-slate-100 transition shadow-xs"
            >
              Post Your Video
            </Link>
          </div>
        </div>
      </div>

      {/* Modals */}
      <VideoShareModal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        videoId={video.id}
        videoTitle={video.title}
      />

      <VideoReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        videoId={video.id}
      />
    </div>
  );
};
