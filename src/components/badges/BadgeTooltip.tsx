import React, { useState } from 'react';

export interface BadgeTooltipProps {
  content: string;
  subtext?: string;
  children: React.ReactNode;
  position?: 'top' | 'bottom';
}

export const BadgeTooltip: React.FC<BadgeTooltipProps> = ({
  content,
  subtext,
  children,
  position = 'top'
}) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div
      className="relative inline-flex items-center"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      onClick={(e) => {
        e.stopPropagation();
        setIsVisible(!isVisible);
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setIsVisible(!isVisible);
        }
      }}
      aria-label={`${content}${subtext ? ` - ${subtext}` : ''}`}
    >
      {children}

      {isVisible && (
        <div
          role="tooltip"
          className={`absolute left-1/2 -translate-x-1/2 z-50 px-2.5 py-1.5 rounded-xl bg-slate-900/95 dark:bg-slate-800/95 text-white shadow-xl backdrop-blur-md pointer-events-none transition-all duration-150 animate-in fade-in zoom-in-95 text-center whitespace-nowrap border border-white/10 ${
            position === 'top' ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          }`}
        >
          <div className="text-[11px] font-bold leading-tight tracking-wide">{content}</div>
          {subtext && <div className="text-[9.5px] text-slate-300 dark:text-slate-400 mt-0.5 leading-tight">{subtext}</div>}
          <div
            className={`absolute left-1/2 -translate-x-1/2 w-0 h-0 border-x-4 border-x-transparent ${
              position === 'top'
                ? 'top-full border-t-4 border-t-slate-900/95 dark:border-t-slate-800/95'
                : 'bottom-full border-b-4 border-b-slate-900/95 dark:border-b-slate-800/95'
            }`}
          />
        </div>
      )}
    </div>
  );
};
