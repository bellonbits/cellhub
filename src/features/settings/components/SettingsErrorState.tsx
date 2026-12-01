import React from 'react';
import { ExclamationCircleIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import { Button } from '../../../components/ui/Button';

export interface SettingsErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const SettingsErrorState: React.FC<SettingsErrorStateProps> = ({
  title = 'Unable to load settings',
  message = 'There was a problem communicating with the CELLHUB service. Please check your connection.',
  onRetry
}) => {
  return (
    <div className="py-16 px-4 text-center max-w-sm mx-auto space-y-3">
      <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto">
        <ExclamationCircleIcon className="w-6 h-6" />
      </div>
      <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
        {title}
      </h3>
      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
        {message}
      </p>
      {onRetry && (
        <div className="pt-2">
          <Button
            type="button"
            size="sm"
            onClick={onRetry}
            className="rounded-full px-5 py-2 font-bold inline-flex items-center gap-1.5 shadow-sm"
          >
            <ArrowPathIcon className="w-4 h-4" />
            <span>Try Again</span>
          </Button>
        </div>
      )}
    </div>
  );
};
