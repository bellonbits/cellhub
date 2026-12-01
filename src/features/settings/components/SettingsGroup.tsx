import React from 'react';

export interface SettingsGroupProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export const SettingsGroup: React.FC<SettingsGroupProps> = ({
  title,
  description,
  children,
  className = ''
}) => {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {(title || description) && (
        <div className="px-4 sm:px-5 pt-3 pb-1">
          {title && (
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {title}
            </h3>
          )}
          {description && (
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 leading-relaxed">
              {description}
            </p>
          )}
        </div>
      )}
      <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border-y border-slate-100 dark:border-slate-800 bg-white dark:bg-black">
        {children}
      </div>
    </div>
  );
};
