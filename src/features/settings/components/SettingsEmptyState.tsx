import React from 'react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';

export interface SettingsEmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
  action?: React.ReactNode;
}

export const SettingsEmptyState: React.FC<SettingsEmptyStateProps> = ({
  title,
  description,
  icon: Icon = MagnifyingGlassIcon,
  action
}) => {
  return (
    <div className="py-16 px-4 text-center max-w-sm mx-auto space-y-3">
      <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
        {title}
      </h3>
      {description && (
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
};
