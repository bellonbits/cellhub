import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeftIcon,
  HeartIcon,
  HandRaisedIcon,
  ChatBubbleLeftRightIcon,
  BookmarkIcon,
  ArrowPathRoundedSquareIcon,
  CheckBadgeIcon,
  ShareIcon,
  BookOpenIcon
} from '@heroicons/react/24/outline';
import {
  HeartIcon as HeartSolid,
  HandRaisedIcon as HandRaisedSolid,
  BookmarkIcon as BookmarkSolid
} from '@heroicons/react/24/solid';
import { useStore } from '../../store/useStore';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { VerificationBadge } from '../../components/badges';

export const PostDetailPage: React.FC = () => {
  const { postId } = useParams<{ postId: string }>();
  const navigate = useNavigate();
  const { posts, toggleLikePost, togglePrayPost, toggleBookmarkPost, toggleRepostPost, addComment, currentUser, isLoggedIn, openAuthModal } = useStore();
  const [commentText, setCommentText] = useState('');
  const [copiedAlert, setCopiedAlert] = useState(false);

  const post = posts.find((p) => p.id === postId) || posts[0];

  const handleProfileClick = (handle: string) => {
    navigate(`/profile/${handle.replace(/^@/, '')}`);
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      openAuthModal('You have to be logged in to post an encouraging reply.');
      return;
    }
    if (!commentText.trim()) return;
    addComment(post.id, commentText);
    setCommentText('');
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedAlert(true);
      setTimeout(() => setCopiedAlert(false), 2000);
    }
  };

  const isLiked = isLoggedIn && !!post.liked;
  const isReposted = isLoggedIn && !!post.reposted;
  const isPrayed = isLoggedIn && !!post.prayed;
  const isBookmarked = isLoggedIn && !!post.bookmarked;

  const categoryVariant =
    post.category === 'Prayer Request'
      ? 'warning'
      : post.category === 'Testimony'
      ? 'success'
      : post.category === 'Scripture'
      ? 'primary'
      : 'neutral';

  return (
    <div className="min-h-screen">
      {/* Top Header */}
      <div className="sticky top-0 z-20 bg-white/90 dark:bg-black/90 backdrop-blur-md px-4 py-3 flex items-center gap-4 border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => navigate(-1)}
          className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          aria-label="Go back"
        >
          <ArrowLeftIcon className="w-5 h-5 text-slate-700 dark:text-slate-300" />
        </button>
        <div>
          <h1 className="font-extrabold text-base leading-tight text-slate-900 dark:text-white">
            Post
          </h1>
          <div className="text-xs text-slate-500 font-medium">{post.category}</div>
        </div>
      </div>

      {copiedAlert && (
        <div className="bg-emerald-500 text-white text-xs font-semibold py-2 px-4 text-center">
          Link copied to clipboard!
        </div>
      )}

      {/* Main Post Card */}
      <motion.article
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800"
      >
        {/* Repost Indicator Header */}
        {(isReposted || post.repostedBy) && (
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3 ml-1 sm:ml-2">
            <ArrowPathRoundedSquareIcon className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>{post.repostedBy ? `${post.repostedBy} reposted` : 'You reposted'}</span>
          </div>
        )}

        {/* Author Header */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleProfileClick(post.handle)}
              className="cursor-pointer focus:outline-none rounded-full"
            >
              <Avatar src={post.avatar} name={post.author} size="lg" className="hover:ring-2 hover:ring-[#1d9bf0] transition" />
            </button>
            <div>
              <div
                onClick={() => handleProfileClick(post.handle)}
                className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-1.5 cursor-pointer hover:underline"
              >
                <span>{post.author}</span>
                {post.verified && (
                  <VerificationBadge type={post.verificationType || 'identity'} size="sm" />
                )}
              </div>
              <div
                onClick={() => handleProfileClick(post.handle)}
                className="text-xs text-slate-500 cursor-pointer hover:text-slate-700 dark:hover:text-slate-300"
              >
                {post.handle}
              </div>
            </div>
          </div>

          <Badge variant={categoryVariant}>{post.category}</Badge>
        </div>

        {/* Scripture Reference */}
        {post.scriptureRef && (
          <div className="text-sm font-bold text-[#1d9bf0] mb-3 inline-flex items-center gap-1.5">
            <BookOpenIcon className="w-4 h-4 shrink-0" />
            <span>{post.scriptureRef}</span>
          </div>
        )}

        {/* Post Full Content */}
        <p className="text-base sm:text-lg text-slate-800 dark:text-slate-100 leading-relaxed break-words mb-4">
          {post.content}
        </p>

        {/* Post Image */}
        {post.image && (
          <div className="rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 mb-4 max-h-[460px] bg-slate-100 dark:bg-slate-900">
            <img src={post.image} alt="Attachment" className="w-full h-full object-cover" />
          </div>
        )}

        {/* Post Metadata */}
        <div className="text-xs text-slate-400 py-3 border-y border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span>{post.time} · CellHub Fellowship</span>
          <span>{post.audience || 'Public'} audience</span>
        </div>

        {/* Stats Row */}
        <div className="flex items-center gap-6 py-3 border-b border-slate-100 dark:border-slate-800 text-xs text-slate-500">
          <div><strong className="text-slate-900 dark:text-white font-bold">{post.likes}</strong> Likes</div>
          <div><strong className="text-slate-900 dark:text-white font-bold">{post.prayers}</strong> Prayers</div>
          <div><strong className="text-slate-900 dark:text-white font-bold">{post.replies}</strong> Replies</div>
          <div><strong className="text-slate-900 dark:text-white font-bold">{post.shares || 0}</strong> Reposts</div>
        </div>

        {/* Action Buttons Row */}
        <div className="flex items-center justify-around text-slate-500 dark:text-slate-400 py-2 border-b border-slate-100 dark:border-slate-800 select-none">
          {/* Like */}
          <button
            onClick={() => {
              if (!isLoggedIn) {
                openAuthModal('You have to be logged in to like posts.');
                return;
              }
              toggleLikePost(post.id);
            }}
            className={`flex items-center gap-2 p-2 rounded-full hover:bg-rose-500/10 transition cursor-pointer ${
              isLiked ? 'text-rose-500 font-bold' : 'hover:text-rose-500'
            }`}
          >
            {isLiked ? <HeartSolid className="w-5 h-5 text-rose-500" /> : <HeartIcon className="w-5 h-5" />}
            <span className="text-xs">Like</span>
          </button>

          {/* Repost */}
          <button
            onClick={() => {
              if (!isLoggedIn) {
                openAuthModal('You have to be logged in to repost.');
                return;
              }
              toggleRepostPost(post.id);
            }}
            className={`flex items-center gap-2 p-2 rounded-full hover:bg-emerald-500/10 transition cursor-pointer ${
              isReposted ? 'text-emerald-500 font-bold' : 'hover:text-emerald-500'
            }`}
          >
            <ArrowPathRoundedSquareIcon className={`w-5 h-5 ${isReposted ? 'text-emerald-500 stroke-[2.5]' : ''}`} />
            <span className="text-xs">{isReposted ? 'Reposted' : 'Repost'}</span>
          </button>

          {/* Pray */}
          <button
            onClick={() => {
              if (!isLoggedIn) {
                openAuthModal('You have to be logged in to pray for posts.');
                return;
              }
              togglePrayPost(post.id);
            }}
            className={`flex items-center gap-2 p-2 rounded-full hover:bg-amber-500/10 transition cursor-pointer ${
              isPrayed ? 'text-amber-500 font-bold' : 'hover:text-amber-500'
            }`}
          >
            {isPrayed ? <HandRaisedSolid className="w-5 h-5 text-amber-500" /> : <HandRaisedIcon className="w-5 h-5" />}
            <span className="text-xs">Pray</span>
          </button>

          {/* Bookmark */}
          <button
            onClick={() => {
              if (!isLoggedIn) {
                openAuthModal('You have to be logged in to bookmark posts.');
                return;
              }
              toggleBookmarkPost(post.id);
            }}
            className={`flex items-center gap-2 p-2 rounded-full hover:bg-[#1d9bf0]/10 transition cursor-pointer ${
              isBookmarked ? 'text-[#1d9bf0] font-bold' : 'hover:text-[#1d9bf0]'
            }`}
          >
            {isBookmarked ? <BookmarkSolid className="w-5 h-5 text-[#1d9bf0]" /> : <BookmarkIcon className="w-5 h-5" />}
            <span className="text-xs">Bookmark</span>
          </button>

          {/* Share */}
          <button
            onClick={handleShare}
            className="flex items-center gap-2 p-2 rounded-full hover:bg-[#1d9bf0]/10 hover:text-[#1d9bf0] transition cursor-pointer"
          >
            <ShareIcon className="w-5 h-5" />
            <span className="text-xs">Share</span>
          </button>
        </div>

        {/* Comment Composer */}
        <form onSubmit={handleAddComment} className="flex gap-3 pt-4">
          <Avatar src={currentUser.avatar} name={currentUser.name} size="md" />
          <div className="flex-1 space-y-2">
            <textarea
              rows={2}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Post an encouraging reply or prayer..."
              className="w-full px-4 py-2.5 rounded-2xl text-sm bg-slate-100 dark:bg-slate-800/80 border border-transparent focus:border-[#1d9bf0] focus:bg-white dark:focus:bg-slate-900 focus:outline-none transition resize-none placeholder:text-slate-400"
            />
            <div className="flex justify-end">
              <Button type="submit" size="sm" className="rounded-full px-5 py-1.5 font-bold">
                Reply
              </Button>
            </div>
          </div>
        </form>
      </motion.article>

      {/* Comments List */}
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        <div className="px-4 py-3 bg-slate-50/50 dark:bg-slate-900/30 text-xs font-bold text-slate-500 uppercase tracking-wider">
          Replies ({post.comments?.length || 0})
        </div>

        {(post.comments || []).map((comment) => (
          <div key={comment.id} className="p-4 sm:p-5 flex gap-3 hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition">
            <button
              onClick={() => handleProfileClick(comment.handle)}
              className="shrink-0 cursor-pointer focus:outline-none rounded-full"
            >
              <Avatar src={comment.avatar} name={comment.author} size="md" className="hover:ring-2 hover:ring-[#1d9bf0] transition" />
            </button>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <div
                  onClick={() => handleProfileClick(comment.handle)}
                  className="font-bold text-sm text-slate-900 dark:text-white cursor-pointer hover:underline"
                >
                  {comment.author}
                  <span className="text-xs text-slate-400 font-normal ml-2">{comment.handle} · {comment.time}</span>
                </div>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {comment.content}
              </p>
            </div>
          </div>
        ))}

        {(!post.comments || post.comments.length === 0) && (
          <div className="p-8 text-center text-slate-400 text-sm">
            No replies yet. Be the first to share an encouragement!
          </div>
        )}
      </div>
    </div>
  );
};
