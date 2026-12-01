import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BookOpenIcon,
  SparklesIcon,
  CalendarDaysIcon,
  CheckCircleIcon,
  PencilSquareIcon,
  BookmarkIcon,
  ArrowRightIcon,
  ClockIcon,
  UserCircleIcon
} from '@heroicons/react/24/outline';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { INITIAL_DEVOTIONALS, INITIAL_READING_PLANS, INITIAL_JOURNAL } from '../../data/mockData';

export const GrowthPage: React.FC = () => {
  const navigate = useNavigate();

  const todayDevotional = INITIAL_DEVOTIONALS[0];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-7">
      {/* Header */}
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[#1d9bf0] font-bold text-xs uppercase tracking-wider mb-1">
            <BookOpenIcon className="w-4 h-4" />
            <span>Spiritual Growth Hub</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">Grow in Word & Fellowship</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Daily devotionals, structured reading plans, and faith reflections from your community.
          </p>
        </div>

        <Button
          onClick={() => navigate('/growth/journal')}
          className="rounded-full px-5 py-2.5 font-bold shadow-sm bg-[#101B36] text-white dark:bg-white dark:text-black flex items-center gap-2 shrink-0 self-start sm:self-center"
        >
          <PencilSquareIcon className="w-4 h-4" />
          <span>Write Reflection</span>
        </Button>
      </div>

      {/* Featured Daily Devotional */}
      {todayDevotional ? (
        <Card className="p-6 bg-gradient-to-br from-[#101B36] via-[#162447] to-[#1E2D52] text-white border-none shadow-md rounded-3xl relative overflow-hidden">
          {todayDevotional.image && (
            <div className="absolute inset-0 opacity-15 pointer-events-none">
              <img
                src={todayDevotional.image}
                alt="Devotional background"
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <div className="relative z-10 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <Badge variant="primary" className="bg-[#1d9bf0]/20 text-[#1d9bf0] border border-[#1d9bf0]/30 font-bold text-xs px-3.5 py-1 rounded-full">
                Today's Devotional · {todayDevotional.date}
              </Badge>
              <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
                {todayDevotional.authorAvatar && (
                  <img
                    src={todayDevotional.authorAvatar}
                    alt={todayDevotional.author}
                    className="w-5 h-5 rounded-full object-cover border border-white/20"
                  />
                )}
                <span>By {todayDevotional.author}</span>
                <span className="opacity-40">·</span>
                <span>{todayDevotional.readTime || '3 min read'}</span>
              </div>
            </div>

            <div>
              <div className="text-sm font-bold text-[#E8B96A] mb-1.5 inline-flex items-center gap-1.5">
                <BookOpenIcon className="w-4 h-4 shrink-0" />
                <span>{todayDevotional.scripture}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white leading-tight">
                {todayDevotional.title}
              </h3>
            </div>

            <p className="text-xs sm:text-sm text-slate-200 line-clamp-3 leading-relaxed">
              &ldquo;{todayDevotional.scriptureText}&rdquo;
            </p>

            <div className="pt-2">
              <Button
                onClick={() => navigate(`/growth/devotionals/${todayDevotional.id}`)}
                className="rounded-full bg-white text-[#101B36] hover:bg-slate-100 font-bold px-6 py-2.5 shadow-sm text-xs sm:text-sm"
              >
                <span>Read Full Devotional</span>
                <ArrowRightIcon className="w-4 h-4 ml-2 inline" />
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <Card className="p-8 bg-gradient-to-br from-[#101B36] via-[#162447] to-[#1E2D52] text-white border-none shadow-md rounded-3xl text-center space-y-3">
          <BookOpenIcon className="w-10 h-10 text-[#1d9bf0] mx-auto opacity-80" />
          <h3 className="text-lg font-bold">Daily Devotional Coming Soon</h3>
          <p className="text-xs text-slate-300 max-w-sm mx-auto">
            Check back for daily morning reflections, scripture insights, and community study guides.
          </p>
        </Card>
      )}

      {/* Bible Reading Plans Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <CalendarDaysIcon className="w-5 h-5 text-emerald-500" />
            <span>Guided Reading Plans</span>
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {INITIAL_READING_PLANS.map((plan) => {
            const percent = Math.round((plan.completedDays.length / plan.days) * 100);
            return (
              <Card key={plan.id} className="p-5 space-y-3 rounded-3xl border border-slate-200 dark:border-slate-800 hover:shadow-md transition">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{plan.theme}</span>
                    <h4 className="font-extrabold text-base text-slate-900 dark:text-white mt-0.5">{plan.title}</h4>
                  </div>
                  <Badge variant="success">{plan.days} Days</Badge>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                  {plan.description}
                </p>

                {/* Progress Bar */}
                <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex justify-between text-xs text-slate-500 font-semibold">
                    <span>Progress: Day {plan.completedDays.length} of {plan.days}</span>
                    <span className="text-emerald-500 font-bold">{percent}%</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-emerald-500 h-full rounded-full transition-all"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              </Card>
            );
          })}

          {INITIAL_READING_PLANS.length === 0 && (
            <div className="col-span-full py-8 text-center text-slate-400 text-xs">
              No reading plans active yet. Stay tuned for new scripture journey series.
            </div>
          )}
        </div>
      </div>

      {/* Community Reflections & Faith Blog Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <PencilSquareIcon className="w-5 h-5 text-amber-500" />
              <span>Community Reflections & Faith Blog</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Reflections, workplace insights, and testimonies written by youth fellowship members.
            </p>
          </div>
          <button
            onClick={() => navigate('/growth/journal')}
            className="text-xs font-bold text-[#1d9bf0] hover:underline cursor-pointer inline-flex items-center gap-1 shrink-0"
          >
            <span>View all articles</span>
            <ArrowRightIcon className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Blog Cards Grid */}
        <div className="grid grid-cols-1 gap-4">
          {INITIAL_JOURNAL.map((entry) => (
            <Card
              key={entry.id}
              onClick={() => navigate('/growth/journal')}
              className="p-4 sm:p-5 cursor-pointer hover:shadow-lg transition-all rounded-3xl border border-slate-200 dark:border-slate-800/80 group flex flex-col md:flex-row gap-5 items-stretch"
            >
              {/* Blog Cover Image */}
              {entry.image && (
                <div className="w-full md:w-56 h-48 md:h-auto rounded-2xl overflow-hidden shrink-0 relative">
                  <img
                    src={entry.image}
                    alt={entry.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {entry.passage && (
                    <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-black/70 backdrop-blur-md text-white border border-white/20 flex items-center gap-1">
                      <BookOpenIcon className="w-3 h-3 text-[#1d9bf0]" />
                      <span>{entry.passage}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Content & Metadata */}
              <div className="flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-2">
                  {/* Author, Date, and Read Time Header */}
                  <div className="flex items-center flex-wrap gap-2 text-xs text-slate-500">
                    {entry.authorAvatar ? (
                      <img
                        src={entry.authorAvatar}
                        alt={entry.author || 'Author'}
                        className="w-5 h-5 rounded-full object-cover"
                      />
                    ) : (
                      <UserCircleIcon className="w-5 h-5 text-slate-400" />
                    )}
                    <span className="font-bold text-slate-800 dark:text-slate-200">{entry.author || 'Fellowship Member'}</span>
                    {entry.authorRole && (
                      <span className="text-[11px] text-slate-400">({entry.authorRole})</span>
                    )}
                    <span className="opacity-40">·</span>
                    <span className="font-medium text-slate-500">{entry.date}</span>
                    {entry.readTime && (
                      <>
                        <span className="opacity-40">·</span>
                        <span className="inline-flex items-center gap-1 text-slate-400">
                          <ClockIcon className="w-3.5 h-3.5" />
                          <span>{entry.readTime}</span>
                        </span>
                      </>
                    )}
                  </div>

                  {/* Title & Subtitle */}
                  <div>
                    <h4 className="font-extrabold text-base sm:text-lg text-slate-900 dark:text-white group-hover:text-[#1d9bf0] transition-colors leading-snug">
                      {entry.title}
                    </h4>
                    {entry.subtitle && (
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                        {entry.subtitle}
                      </p>
                    )}
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {entry.content}
                  </p>
                </div>

                {/* Footer Tags & Read Action */}
                <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                  <div className="flex flex-wrap gap-1.5">
                    {entry.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <span className="text-xs font-bold text-[#1d9bf0] inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    <span>Read Reflection</span>
                    <ArrowRightIcon className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Card>
          ))}

          {INITIAL_JOURNAL.length === 0 && (
            <div className="py-12 text-center text-slate-400">
              <p className="text-xs mb-3">No community faith articles or reflections published yet.</p>
              <Button
                onClick={() => navigate('/growth/journal')}
                className="rounded-full px-5 py-2 font-bold bg-[#101B36] dark:bg-white text-white dark:text-black text-xs"
              >
                Write First Reflection
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
