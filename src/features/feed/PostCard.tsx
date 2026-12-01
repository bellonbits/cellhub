import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HeartIcon,
  HandRaisedIcon,
  ChatBubbleLeftRightIcon,
  BookmarkIcon,
  ArrowPathRoundedSquareIcon,
  CheckBadgeIcon,
  BookOpenIcon
} from '@heroicons/react/24/outline';
import {
  HeartIcon as HeartSolid,
  HandRaisedIcon as HandRaisedSolid,
  BookmarkIcon as BookmarkSolid
} from '@heroicons/react/24/solid';
import { Post } from '../../types';
import { useStore } from '../../store/useStore';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { VerificationBadge } from '../../components/badges';
import { triggerPrayerBurst } from '../../lib/animeAnimations';

export interface PostCardProps {
  post: Post;
}

export const PostCard: React.FC<PostCardProps> = ({ post }) => {
  const navigate = useNavigate();
  const { toggleLikePost, togglePrayPost, toggleBookmarkPost, toggleRepostPost, addComment, currentUser, isLoggedIn, openAuthModal } = useStore();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');

  const handleProfileClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const handleClean = post.handle.replace(/^@/, '');
    navigate(`/profile/${handleClean}`);
  };

  const handlePostClick = () => {
    navigate(`/posts/${post.id}`);
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      openAuthModal('You have to be logged in to post a reply.');
      return;
    }
    if (!commentText.trim()) return;
    addComment(post.id, commentText);
    setCommentText('');
  };

  const categoryVariant =
    post.category === 'Prayer Request'
      ? 'warning'
      : post.category === 'Testimony'
      ? 'success'
      : post.category === 'Scripture'
      ? 'primary'
      : 'neutral';

  const isPrayed = isLoggedIn && !!post.prayed;
  const isLiked = isLoggedIn && !!post.liked;
  const isReposted = isLoggedIn && !!post.reposted;
  const isBookmarked = isLoggedIn && !!post.bookmarked;

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="border-b border-slate-200 dark:border-slate-800 p-4 sm:p-5 hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors"
    >
      {/* Repost Indicator Header */}
      {(isReposted || post.repostedBy) && (
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2 ml-3 sm:ml-5">
          <ArrowPathRoundedSquareIcon className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{post.repostedBy ? `${post.repostedBy} reposted` : 'You reposted'}</span>
        </div>
      )}

      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={handleProfileClick}
          className="shrink-0 cursor-pointer focus:outline-none rounded-full"
          aria-label={`View ${post.author}'s profile`}
        >
          <Avatar src={post.avatar} name={post.author} size="md" className="hover:ring-2 hover:ring-[#1d9bf0] transition" />
        </button>

        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center justify-between gap-2 mb-1">
            <div
              onClick={handleProfileClick}
              className="flex items-center gap-1.5 truncate cursor-pointer group"
            >
              <span className="font-bold text-sm text-slate-900 dark:text-white truncate group-hover:underline">
                {post.author}
              </span>
              {post.verified && (
                <VerificationBadge type={post.verificationType || 'identity'} size="xs" />
              )}
              <span className="text-xs text-slate-500 truncate group-hover:text-slate-700 dark:group-hover:text-slate-300">
                {post.handle}
              </span>
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs text-slate-400 shrink-0">{post.time}</span>
            </div>

            <Badge variant={categoryVariant}>{post.category}</Badge>
          </div>

          {/* Scripture Ref if present */}
          {post.scriptureRef && (
            <div
              onClick={handlePostClick}
              className="text-xs font-semibold text-[#1d9bf0] mb-1 cursor-pointer hover:underline inline-flex items-center gap-1.5"
            >
              <BookOpenIcon className="w-3.5 h-3.5 shrink-0" />
              <span>{post.scriptureRef}</span>
            </div>
          )}

          {/* Post Content */}
          <p
            onClick={handlePostClick}
            className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed break-words mb-3 cursor-pointer"
          >
            {post.content}
          </p>

          {/* Post Image */}
          {post.image && (
            <div
              onClick={handlePostClick}
              className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 mb-3 max-h-80 bg-slate-100 dark:bg-slate-900 cursor-pointer hover:opacity-95 transition"
            >
              <img src={post.image} alt="Post attachment" className="w-full h-full object-cover" />
            </div>
          )}

          {/* Action buttons */}
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 max-w-md pt-1 select-none">
            {/* Replies */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (!isLoggedIn) {
                  openAuthModal('You have to be logged in to view and post replies.');
                  return;
                }
                setShowComments(!showComments);
              }}
              className="flex items-center gap-1.5 text-xs hover:text-[#1d9bf0] transition-colors p-1.5 -ml-1.5 rounded-full hover:bg-[#1d9bf0]/10 cursor-pointer"
              aria-label="Replies"
            >
              <ChatBubbleLeftRightIcon className="w-4 h-4" />
              <span>{post.replies}</span>
            </button>

            {/* Prayer count action */}
            <motion.button
              whileTap={{ scale: 0.88 }}
              onClick={(e) => {
                e.stopPropagation();
                if (!isLoggedIn) {
                  openAuthModal('You have to be logged in to pray for posts.');
                  return;
                }
                triggerPrayerBurst(e.currentTarget);
                togglePrayPost(post.id);
              }}
              className={`flex items-center gap-1.5 text-xs transition-colors p-1.5 rounded-full hover:bg-amber-500/10 cursor-pointer ${
                isPrayed
                  ? 'text-amber-500 font-bold'
                  : 'hover:text-amber-500 text-slate-500 dark:text-slate-400'
              }`}
              aria-label="Pray for this request"
            >
              {isPrayed ? (
                <HandRaisedSolid className="w-4 h-4 text-amber-500" />
              ) : (
                <HandRaisedIcon className="w-4 h-4" />
              )}
              <span>Pray ({post.prayers})</span>
            </motion.button>

            {/* Like count action */}
            <motion.button
              whileTap={{ scale: 0.88 }}
              onClick={(e) => {
                e.stopPropagation();
                if (!isLoggedIn) {
                  openAuthModal('You have to be logged in to like posts.');
                  return;
                }
                if (!post.liked) triggerPrayerBurst(e.currentTarget);
                toggleLikePost(post.id);
              }}
              className={`flex items-center gap-1.5 text-xs transition-colors p-1.5 rounded-full hover:bg-rose-500/10 cursor-pointer ${
                isLiked
                  ? 'text-rose-500 font-bold'
                  : 'hover:text-rose-500 text-slate-500 dark:text-slate-400'
              }`}
              aria-label="Like"
            >
              {isLiked ? (
                <HeartSolid className="w-4 h-4 text-rose-500" />
              ) : (
                <HeartIcon className="w-4 h-4" />
              )}
              <span>{post.likes}</span>
            </motion.button>

            {/* Repost action */}
            <motion.button
              whileTap={{ scale: 0.88 }}
              onClick={(e) => {
                e.stopPropagation();
                if (!isLoggedIn) {
                  openAuthModal('You have to be logged in to repost.');
                  return;
                }
                toggleRepostPost(post.id);
              }}
              className={`flex items-center gap-1.5 text-xs transition-colors p-1.5 rounded-full hover:bg-emerald-500/10 cursor-pointer ${
                isReposted
                  ? 'text-emerald-500 font-bold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-emerald-500'
              }`}
              aria-label="Repost"
              title={isReposted ? 'Undo Repost' : 'Repost'}
            >
              <ArrowPathRoundedSquareIcon
                className={`w-4 h-4 transition-transform duration-200 ${
                  isReposted ? 'text-emerald-500 stroke-[2.5]' : ''
                }`}
              />
              <span className={isReposted ? 'text-emerald-500 font-bold' : ''}>
                {post.shares || 0}
              </span>
            </motion.button>

            {/* Bookmark action */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (!isLoggedIn) {
                  openAuthModal('You have to be logged in to bookmark posts.');
                  return;
                }
                toggleBookmarkPost(post.id);
              }}
              className={`flex items-center gap-1.5 text-xs transition-colors p-1.5 rounded-full hover:bg-[#1d9bf0]/10 cursor-pointer ${
                isBookmarked
                  ? 'text-[#1d9bf0]'
                  : 'hover:text-[#1d9bf0] text-slate-500 dark:text-slate-400'
              }`}
              aria-label="Bookmark"
            >
              {isBookmarked ? (
                <BookmarkSolid className="w-4 h-4 text-[#1d9bf0]" />
              ) : (
                <BookmarkIcon className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Expandable Comments Drawer */}
          <AnimatePresence>
            {showComments && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3"
              >
                {/* Comment Input */}
                <form onSubmit={handleAddComment} className="flex gap-2">
                  <Avatar src={currentUser.avatar} name={currentUser.name} size="xs" />
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Write an encouraging reply..."
                    className="flex-1 px-3 py-1.5 rounded-full text-xs bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-[#1d9bf0] focus:outline-none"
                  />
                  <Button type="submit" size="sm" className="px-3 py-1 text-xs">
                    Reply
                  </Button>
                </form>

                {/* Existing Comments */}
                <div className="space-y-2">
                  {(post.comments || []).map((comment) => (
                    <div key={comment.id} className="flex gap-2 text-xs">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/profile/${comment.handle.replace(/^@/, '')}`);
                        }}
                        className="cursor-pointer shrink-0 rounded-full"
                      >
                        <Avatar src={comment.avatar} name={comment.author} size="xs" />
                      </button>
                      <div className="flex-1 bg-slate-100 dark:bg-slate-800/60 rounded-xl p-2.5">
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/profile/${comment.handle.replace(/^@/, '')}`);
                          }}
                          className="font-bold text-slate-900 dark:text-white flex items-center gap-1 cursor-pointer hover:underline"
                        >
                          {comment.author}
                          <span className="text-[10px] text-slate-400 font-normal">· {comment.time}</span>
                        </div>
                        <p className="text-slate-700 dark:text-slate-300 mt-0.5">{comment.content}</p>
                      </div>
                    </div>
                  ))}
                  {(!post.comments || post.comments.length === 0) && (
                    <p className="text-xs text-slate-400 italic">No replies yet. Be the first to encourage!</p>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.article>
  );
};
