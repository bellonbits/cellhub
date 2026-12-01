import React from 'react';
import { ChevronRightIcon } from '@heroicons/react/24/outline';

export interface SettingsRowProps {
  title: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
  onClick?: () => void;
  control?: React.ReactNode;
  showChevron?: boolean;
  destructive?: boolean;
  disabled?: boolean;
  className?: string;
  badge?: React.ReactNode;
}

export const SettingsRow: React.FC<SettingsRowProps> = ({
  title,
  description,
  icon: Icon,
  onClick,
  control,
  showChevron = false,
  destructive = false,
  disabled = false,
  className = '',
  badge
}) => {
  const isClickable = !!onClick && !disabled;

  return (
    <div
      onClick={isClickable ? onClick : undefined}
      className={`flex items-center justify-between p-4 sm:p-5 transition-colors ${
        isClickable
          ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900/60 active:bg-slate-100/70 dark:active:bg-slate-900'
          : ''
      } ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
    >
      <div className="flex items-start gap-3.5 min-w-0 pr-3">
        {Icon && (
          <div className="pt-0.5">
            <Icon
              className={`w-5 h-5 shrink-0 ${
                destructive
                  ? 'text-rose-500'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            />
          </div>
        )}
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={`text-sm sm:text-[15px] font-semibold leading-snug truncate ${
                destructive
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-slate-900 dark:text-slate-100'
              }`}
            >
              {title}
            </span>
            {badge}
          </div>
          {description && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
              {description}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {control}
        {showChevron && (
          <ChevronRightIcon className="w-4 h-4 text-slate-400 dark:text-slate-500" />
        )}
      </div>
    </div>
  );
};
