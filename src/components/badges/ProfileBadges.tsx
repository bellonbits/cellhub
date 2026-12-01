import React from 'react';
import { VerificationBadge } from './VerificationBadge';
import { AchievementBadge } from './AchievementBadge';
import { VerificationType, AchievementType } from './BadgeIcon';

export interface ProfileBadgesProps {
  verified?: boolean;
  verificationType?: VerificationType;
  achievements?: Array<{
    type: AchievementType;
    title?: string;
    description?: string;
  }>;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  layout?: 'compact' | 'expanded';
  className?: string;
}

export const ProfileBadges: React.FC<ProfileBadgesProps> = ({
  verified = false,
  verificationType = 'identity',
  achievements = [],
  size = 'md',
  layout = 'compact',
  className = ''
}) => {
  if (!verified && achievements.length === 0) return null;

  if (layout === 'compact') {
    return (
      <div className={`inline-flex items-center gap-1.5 ${className}`}>
        {verified && (
          <VerificationBadge
            type={verificationType}
            size={size === 'lg' ? 'md' : size}
          />
        )}
        {achievements.slice(0, 3).map((ach, idx) => (
          <AchievementBadge
            key={`${ach.type}-${idx}`}
            type={ach.type}
            title={ach.title}
            description={ach.description}
            size={size === 'lg' ? 'md' : 'xs'}
          />
        ))}
      </div>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex flex-wrap items-center gap-2">
        {verified && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80">
            <VerificationBadge type={verificationType} size="md" />
            <div className="text-xs font-bold text-slate-800 dark:text-slate-200 capitalize">
              {verificationType.replace('_', ' ')}
            </div>
          </div>
        )}

        {achievements.map((ach, idx) => (
          <div
            key={`${ach.type}-${idx}`}
            className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800"
          >
            <AchievementBadge
              type={ach.type}
              title={ach.title}
              description={ach.description}
              size="md"
            />
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {ach.title || ach.type.replace('_', ' ')}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
