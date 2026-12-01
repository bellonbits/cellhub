import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeftIcon,
  BookOpenIcon,
  CheckCircleIcon,
  ShareIcon,
  BookmarkIcon,
  SparklesIcon
} from '@heroicons/react/24/outline';
import { CheckCircleIcon as CheckCircleSolid } from '@heroicons/react/24/solid';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { INITIAL_DEVOTIONALS } from '../../data/mockData';

export const DevotionalDetailPage: React.FC = () => {
  const { devotionalId } = useParams<{ devotionalId: string }>();
  const navigate = useNavigate();
  const [completed, setCompleted] = useState(false);
  const [copied, setCopied] = useState(false);

  const devotional = INITIAL_DEVOTIONALS.find((d) => d.id === devotionalId) || INITIAL_DEVOTIONALS[0];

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
            onClick={() => navigate('/growth')}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            aria-label="Go back"
          >
            <ArrowLeftIcon className="w-5 h-5 text-slate-700 dark:text-slate-300" />
          </button>
          <div>
            <h1 className="font-extrabold text-base leading-tight text-slate-900 dark:text-white">
              Daily Devotional
            </h1>
            <div className="text-xs text-slate-500 font-medium">{devotional.date} · {devotional.author}</div>
          </div>
        </div>

        <button
          onClick={handleShare}
          className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 cursor-pointer"
          aria-label="Share devotional"
        >
          <ShareIcon className="w-5 h-5" />
        </button>
      </div>

      {copied && (
        <div className="bg-emerald-500 text-white text-xs font-semibold py-2 px-4 text-center">
          Devotional link copied to clipboard!
        </div>
      )}

      {/* Main Devotional Body */}
      <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-3xl mx-auto">
        {/* Hero Cover Image */}
        {devotional.image && (
          <div className="w-full h-56 sm:h-80 rounded-3xl overflow-hidden shadow-lg relative bg-slate-900">
            <img
              src={devotional.image}
              alt={devotional.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 text-white flex items-center justify-between text-xs">
              <span className="font-bold bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/20">
                {devotional.scripture}
              </span>
              <span className="bg-black/60 backdrop-blur-md px-3 py-1 rounded-full">
                {devotional.readTime || '3 min read'}
              </span>
            </div>
          </div>
        )}

        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="primary" className="rounded-full px-3 py-0.5 text-xs font-bold">
              Scripture Reflection
            </Badge>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs font-medium text-slate-500">{devotional.date}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-tight">
            {devotional.title}
          </h2>

          <div className="flex items-center gap-2.5 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            {devotional.authorAvatar && (
              <img
                src={devotional.authorAvatar}
                alt={devotional.author}
                className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700"
              />
            )}
            <div>
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200">Written by {devotional.author}</div>
              <div className="text-[11px] text-slate-400">{devotional.date} · {devotional.readTime || '3 min read'}</div>
            </div>
          </div>
        </div>

        {/* Scripture Box */}
        <div className="p-5 sm:p-6 rounded-3xl bg-amber-500/10 border border-amber-500/20 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 inline-flex items-center gap-1.5">
            <BookOpenIcon className="w-4 h-4 shrink-0" />
            <span>{devotional.scripture}</span>
          </div>
          <p className="text-sm sm:text-base font-serif italic text-slate-800 dark:text-slate-200 leading-relaxed">
            "{devotional.scriptureText}"
          </p>
        </div>

        {/* Content */}
        <div className="space-y-4 text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed">
          <p>{devotional.content}</p>
        </div>

        {/* Reflection Questions */}
        <Card className="p-5 sm:p-6 space-y-3 bg-slate-50 dark:bg-slate-900/50">
          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <SparklesIcon className="w-4 h-4 text-[#1d9bf0]" />
            <span>Meditation & Application</span>
          </h3>
          <ul className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 space-y-2 list-disc list-inside">
            {devotional.reflectionQuestions.map((q, idx) => (
              <li key={idx} className="leading-relaxed">{q}</li>
            ))}
          </ul>
        </Card>

        {/* Guided Closing Prayer */}
        <div className="p-5 rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Closing Prayer</div>
          <p className="text-xs sm:text-sm font-medium italic text-slate-700 dark:text-slate-300 leading-relaxed">
            "{devotional.prayer}"
          </p>
        </div>

        {/* Complete Action */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
          <Button
            size="md"
            variant={completed ? 'secondary' : 'primary'}
            onClick={() => setCompleted(!completed)}
            className={`rounded-full px-6 py-2.5 font-bold transition ${
              completed ? 'bg-emerald-500 hover:bg-emerald-600 text-white' : 'bg-[#101B36] text-white dark:bg-white dark:text-black'
            }`}
          >
            {completed ? (
              <span className="flex items-center gap-2">
                <CheckCircleSolid className="w-5 h-5 text-white" />
                <span>Reflection Completed</span>
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <CheckCircleIcon className="w-5 h-5" />
                <span>Mark as Completed</span>
              </span>
            )}
          </Button>

          <Button
            variant="outline"
            size="md"
            onClick={() => navigate('/growth/journal')}
            className="rounded-full px-5 py-2 font-bold"
          >
            Write Journal Note
          </Button>
        </div>
      </div>
    </div>
  );
};
