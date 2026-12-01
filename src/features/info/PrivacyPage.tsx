import React from 'react';
import { LockClosedIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
import { Card } from '../../components/ui/Card';

export const PrivacyPage: React.FC = () => {
  return (
    <div className="p-4 sm:p-6 space-y-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 text-indigo-500 font-bold text-xs uppercase tracking-wider mb-1">
          <LockClosedIcon className="w-4 h-4" />
          <span>Data Protection</span>
        </div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">Privacy Policy</h2>
        <p className="text-xs text-slate-500 mt-1">
          Your personal spiritual journeys, prayer requests, and private direct messages belong to you.
        </p>
      </div>

      <div className="space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        <Card className="p-5 space-y-2">
          <h3 className="font-bold text-base text-slate-900 dark:text-white">
            1. Zero Third-Party Data Selling
          </h3>
          <p className="text-xs sm:text-sm">
            CellHub is built for faith and community, not targeted advertising. We never sell your personal information or quiet time reflections to advertisers.
          </p>
        </Card>

        <Card className="p-5 space-y-2">
          <h3 className="font-bold text-base text-slate-900 dark:text-white">
            2. Private & Anonymous Prayer Options
          </h3>
          <p className="text-xs sm:text-sm">
            Believers can choose to submit prayer requests confidentially to cell leaders only, or anonymously on the public prayer wall.
          </p>
        </Card>
      </div>
    </div>
  );
};
