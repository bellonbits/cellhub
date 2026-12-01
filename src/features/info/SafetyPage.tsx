import React from 'react';
import { ShieldCheckIcon, LockClosedIcon, CheckBadgeIcon } from '@heroicons/react/24/outline';
import { Card } from '../../components/ui/Card';

export const SafetyPage: React.FC = () => {
  return (
    <div className="p-4 sm:p-6 space-y-6">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 text-emerald-500 font-bold text-xs uppercase tracking-wider mb-1">
          <ShieldCheckIcon className="w-4 h-4" />
          <span>Trust & Verification</span>
        </div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">Safety in Fellowship</h2>
        <p className="text-xs text-slate-500 mt-1">
          How CellHub protects believers, verifies cell leaders, and maintains healthy community accountability.
        </p>
      </div>

      <div className="space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        <Card className="p-5 space-y-2">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <CheckBadgeIcon className="w-5 h-5 text-[#1d9bf0]" />
            Verified Cell Leaders
          </h3>
          <p className="text-xs sm:text-sm">
            Cell leaders undergo pastoral and community verification to ensure small groups are led with maturity, wisdom, and biblical integrity.
          </p>
        </Card>

        <Card className="p-5 space-y-2">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <LockClosedIcon className="w-5 h-5 text-amber-500" />
            Minor Safe Mode & Reporting
          </h3>
          <p className="text-xs sm:text-sm">
            High school and university youth benefit from consent-based messaging. Unsolicited direct messages are blocked until mutually accepted.
          </p>
        </Card>
      </div>
    </div>
  );
};
