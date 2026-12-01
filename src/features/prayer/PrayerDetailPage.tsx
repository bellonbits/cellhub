import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeftIcon,
  HandRaisedIcon,
  ShareIcon,
  CheckBadgeIcon,
  SparklesIcon,
  ChatBubbleLeftRightIcon,
  BookOpenIcon
} from '@heroicons/react/24/outline';
import { HandRaisedIcon as HandRaisedSolid } from '@heroicons/react/24/solid';
import { useStore } from '../../store/useStore';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { triggerPrayerBurst } from '../../lib/animeAnimations';

export const PrayerDetailPage: React.FC = () => {
  const { requestId } = useParams<{ requestId: string }>();
  const navigate = useNavigate();
  const { posts, togglePrayPost, addComment, currentUser, isLoggedIn, openAuthModal } = useStore();
  const [commentText, setCommentText] = useState('');
  const [copied, setCopied] = useState(false);

  // Match by id or fallback to the first prayer request post
  const prayerPost = posts.find((p) => p.id === requestId) || posts.find((p) => p.category === 'Prayer Request') || posts[0];

  const handleProfileClick = (handle: string) => {
    navigate(`/profile/${handle.replace(/^@/, '')}`);
  };

  const handleAddEncouragement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      openAuthModal('You have to be logged in to leave an encouraging prayer.');
      return;
    }
    if (!commentText.trim()) return;
    addComment(prayerPost.id, commentText);
    setCommentText('');
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Top Header */}
      <div className="sticky top-0 z-20 bg-white/90 dark:bg-black/90 backdrop-blur-md px-4 py-3 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/prayers')}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            aria-label="Go back"
          >
            <ArrowLeftIcon className="w-5 h-5 text-slate-700 dark:text-slate-300" />
          </button>
          <div>
            <h1 className="font-extrabold text-base leading-tight text-slate-900 dark:text-white">
              Prayer Request
            </h1>
            <div className="text-xs text-slate-500 font-medium">Intercession & Support</div>
          </div>
        </div>

        <button
          onClick={handleShare}
          className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 cursor-pointer"
          aria-label="Share request"
        >
          <ShareIcon className="w-5 h-5" />
        </button>
      </div>

      {copied && (
        <div className="bg-emerald-500 text-white text-xs font-semibold py-2 px-4 text-center">
          Prayer link copied to clipboard!
        </div>
      )}

      {/* Main Request Body */}
      <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 space-y-4">
        {/* Author Details */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleProfileClick(prayerPost.handle)}
              className="cursor-pointer focus:outline-none rounded-full"
            >
              <Avatar src={prayerPost.avatar} name={prayerPost.author} size="lg" className="hover:ring-2 hover:ring-amber-500 transition" />
            </button>
            <div>
              <div
                onClick={() => handleProfileClick(prayerPost.handle)}
                className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-1.5 cursor-pointer hover:underline"
              >
                <span>{prayerPost.author}</span>
                {prayerPost.verified && <CheckBadgeIcon className="w-4 h-4 text-[#1d9bf0]" />}
              </div>
              <div
                onClick={() => handleProfileClick(prayerPost.handle)}
                className="text-xs text-slate-500 cursor-pointer hover:underline"
              >
                {prayerPost.handle} · {prayerPost.time}
              </div>
            </div>
          </div>

          <Badge variant="warning" className="px-3 py-1 text-xs">
            Prayer Request
          </Badge>
        </div>

        {/* Scripture reference if any */}
        {prayerPost.scriptureRef && (
          <div className="text-sm font-bold text-amber-600 dark:text-amber-400 inline-flex items-center gap-1.5">
            <BookOpenIcon className="w-4 h-4 shrink-0" />
            <span>{prayerPost.scriptureRef}</span>
          </div>
        )}

        {/* Story Content */}
        <p className="text-base sm:text-lg text-slate-800 dark:text-slate-100 leading-relaxed break-words">
          {prayerPost.content}
        </p>

        {/* Intercession Card / Status */}
        <Card className="p-5 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border-amber-200 dark:border-amber-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-600 dark:text-amber-400">
              <HandRaisedIcon className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-extrabold text-base text-slate-900 dark:text-white">
                {prayerPost.prayers} Believers Standing in Prayer
              </h4>
              <p className="text-xs text-slate-500">
                Join our fellowship in lifting this burden before God today.
              </p>
            </div>
          </div>

          <Button
            size="md"
            variant={prayerPost.prayed ? 'secondary' : 'primary'}
            onClick={(e) => {
              if (!isLoggedIn) {
                openAuthModal('You have to be logged in to pray for this request.');
                return;
              }
              if (!prayerPost.prayed) triggerPrayerBurst(e.currentTarget);
              togglePrayPost(prayerPost.id);
            }}
            className={`rounded-full px-6 py-2.5 font-bold transition shrink-0 ${
              prayerPost.prayed
                ? 'bg-amber-500 text-white hover:bg-amber-600'
                : 'bg-[#101B36] text-white dark:bg-white dark:text-black'
            }`}
          >
            {prayerPost.prayed ? (
              <span className="flex items-center gap-2">
                <HandRaisedSolid className="w-4 h-4" />
                <span>Standing in Prayer</span>
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <HandRaisedIcon className="w-4 h-4" />
                <span>Join in Prayer</span>
              </span>
            )}
          </Button>
        </Card>

        {/* Author Updates / Progress */}
        <div className="space-y-2 pt-2">
          <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500">Prayer Updates & Answers</h4>
          <Card className="p-4 bg-slate-50 dark:bg-slate-900/50 space-y-1">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Update from {prayerPost.author}</span>
              <span>Recent</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              "Thank you so much to everyone in the cells praying with me. God is opening hearts and giving our fellowship team peaceful unity as we move forward!"
            </p>
          </Card>
        </div>
      </div>

      {/* Encouragement Composer */}
      <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800">
        <h4 className="font-extrabold text-sm text-slate-900 dark:text-white mb-3">
          Leave a Word of Scripture or Encouragement
        </h4>
        <form onSubmit={handleAddEncouragement} className="flex gap-3">
          <Avatar src={currentUser.avatar} name={currentUser.name} size="md" />
          <div className="flex-1 space-y-2">
            <textarea
              rows={2}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a prayer, scripture promise, or encouragement..."
              className="w-full px-4 py-2.5 rounded-2xl text-sm bg-slate-100 dark:bg-slate-800/80 border border-transparent focus:border-[#1d9bf0] focus:bg-white dark:focus:bg-slate-900 focus:outline-none transition resize-none placeholder:text-slate-400"
            />
            <div className="flex justify-end">
              <Button type="submit" size="sm" className="rounded-full px-5 py-1.5 font-bold">
                Send Encouragement
              </Button>
            </div>
          </div>
        </form>
      </div>

      {/* Encouragements Thread */}
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        <div className="px-4 py-3 bg-slate-50/50 dark:bg-slate-900/30 text-xs font-bold text-slate-500 uppercase tracking-wider">
          Prayers & Encouragements ({prayerPost.comments?.length || 0})
        </div>

        {(prayerPost.comments || []).map((comment) => (
          <div key={comment.id} className="p-4 sm:p-5 flex gap-3 hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition">
            <button
              onClick={() => handleProfileClick(comment.handle)}
              className="shrink-0 cursor-pointer focus:outline-none rounded-full"
            >
              <Avatar src={comment.avatar} name={comment.author} size="md" className="hover:ring-2 hover:ring-amber-500 transition" />
            </button>
            <div className="flex-1 min-w-0">
              <div
                onClick={() => handleProfileClick(comment.handle)}
                className="font-bold text-sm text-slate-900 dark:text-white cursor-pointer hover:underline mb-0.5"
              >
                {comment.author}
                <span className="text-xs text-slate-400 font-normal ml-2">{comment.handle} · {comment.time}</span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {comment.content}
              </p>
            </div>
          </div>
        ))}

        {(!prayerPost.comments || prayerPost.comments.length === 0) && (
          <div className="p-8 text-center text-slate-400 text-sm">
            Be the first brother or sister to post a prayer of support!
          </div>
        )}
      </div>
    </div>
  );
};
