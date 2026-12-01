import React from 'react';
import { BadgeIcon, AchievementType } from './BadgeIcon';
import { BadgeTooltip } from './BadgeTooltip';

export interface AchievementBadgeProps {
  type: AchievementType;
  title?: string;
  description?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showTooltip?: boolean;
  className?: string;
}

const ACHIEVEMENT_METADATA: Record<AchievementType, { title: string; description: string }> = {
  prayer: {
    title: 'Prayer Warrior',
    description: 'Faithfully interceding for brothers and sisters'
  },
  bible_study: {
    title: 'Berean Scripture Student',
    description: 'Daily immersion and study in the Word of God'
  },
  community: {
    title: 'Fellowship Pillar',
    description: 'Active contributor in youth cell gatherings'
  },
  encouragement: {
    title: 'Encouraging Heart',
    description: 'Uplifting the brethren with grace and hope'
  },
  consistency: {
    title: 'Faithful Walk',
    description: 'Steadfast daily devotion and quiet time streak'
  },
  faith: {
    title: 'Grounded in Faith',
    description: 'Deeply anchored in Christ Jesus and Christian doctrine'
  },
  worship: {
    title: 'Praise & Worship',
    description: 'Lifting holy hands and worshipping in spirit and truth'
  },
  spiritual_growth: {
    title: 'Fruitful Disciple',
    description: 'Growing in spiritual maturity and bearing good fruit'
  }
};

export const AchievementBadge: React.FC<AchievementBadgeProps> = ({
  type,
  title,
  description,
  size = 'md',
  showTooltip = true,
  className = ''
}) => {
  const meta = ACHIEVEMENT_METADATA[type] || { title: title || 'Achievement', description: description || '' };
  const badgeTitle = title || meta.title;
  const badgeDesc = description || meta.description;

  const iconElement = (
    <BadgeIcon
      type={type}
      isVerification={false}
      size={size}
      className={className}
    />
  );

  if (!showTooltip) return iconElement;

  return (
    <BadgeTooltip content={badgeTitle} subtext={badgeDesc}>
      {iconElement}
    </BadgeTooltip>
  );
};
