import React from 'react';
import { BookOpenIcon, HeartIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
import { Card } from '../../components/ui/Card';

export const GuidelinesPage: React.FC = () => {
  return (
    <div className="p-4 sm:p-6 space-y-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 text-[#1d9bf0] font-bold text-xs uppercase tracking-wider mb-1">
          <BookOpenIcon className="w-4 h-4" />
          <span>Fellowship Standards</span>
        </div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">Community Guidelines</h2>
        <p className="text-xs text-slate-500 mt-1">
          Guiding principles for cultivating a Christ-centered, respectful, and safe youth fellowship.
        </p>
      </div>

      <div className="space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        <Card className="p-5 space-y-2">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <HeartIcon className="w-5 h-5 text-rose-500" />
            1. Grace, Love & Mutual Encouragement
          </h3>
          <p className="text-xs sm:text-sm">
            CellHub is a sanctuary for young believers to grow in Christ. All speech, posts, and replies should be gracious, uplifting, and spoken in truth with love.
          </p>
        </Card>

        <Card className="p-5 space-y-2">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheckIcon className="w-5 h-5 text-emerald-500" />
            2. Confidentiality in Prayer
          </h3>
          <p className="text-xs sm:text-sm">
            Prayer requests shared within cell groups or direct accountability chats are sacred and private. Honor one another by holding sensitive burdens in trust.
          </p>
        </Card>

        <Card className="p-5 space-y-2">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpenIcon className="w-5 h-5 text-[#1d9bf0]" />
            3. Sound Doctrine & Biblical Discussions
          </h3>
          <p className="text-xs sm:text-sm">
            We welcome sincere questions, honest doubts, and lively Bible study. Discussions should point back to Scripture and seek mutual edification rather than divisive arguments.
          </p>
        </Card>
      </div>
    </div>
  );
};
