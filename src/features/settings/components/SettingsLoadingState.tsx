import React from 'react';

export interface SettingsLoadingStateProps {
  rows?: number;
  message?: string;
}

export const SettingsLoadingState: React.FC<SettingsLoadingStateProps> = ({
  rows = 5,
  message = 'Loading settings...'
}) => {
  return (
    <div className="p-4 sm:p-6 space-y-4 animate-pulse">
      <div className="h-5 w-44 bg-slate-200 dark:bg-slate-800 rounded-md mb-2" />
      <div className="divide-y divide-slate-100 dark:divide-slate-800 border-y border-slate-100 dark:border-slate-800">
        {[...Array(rows)].map((_, i) => (
          <div key={i} className="py-4 flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-4 w-48 sm:w-64 bg-slate-200 dark:bg-slate-800 rounded-md" />
              <div className="h-3 w-32 sm:w-40 bg-slate-100 dark:bg-slate-800/60 rounded-md" />
            </div>
            <div className="h-6 w-11 bg-slate-200 dark:bg-slate-800 rounded-full" />
          </div>
        ))}
      </div>
      <div className="text-center text-xs text-slate-400 py-2">{message}</div>
    </div>
  );
};
