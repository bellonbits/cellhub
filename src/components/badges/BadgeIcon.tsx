import React from 'react';

export type VerificationType =
  | 'identity'
  | 'church'
  | 'organization'
  | 'cell_leader'
  | 'pastor'
  | 'official';

export type AchievementType =
  | 'prayer'
  | 'bible_study'
  | 'community'
  | 'encouragement'
  | 'consistency'
  | 'faith'
  | 'worship'
  | 'spiritual_growth';

export interface BadgeIconProps {
  type: VerificationType | AchievementType;
  isVerification?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const BadgeIcon: React.FC<BadgeIconProps> = ({
  type,
  isVerification = false,
  size = 'sm',
  className = ''
}) => {
  const sizeMap = {
    xs: 'w-3.5 h-3.5',
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
    xl: 'w-8 h-8'
  };

  const containerSize = sizeMap[size];

  // ==========================================
  // VERIFICATION BADGE ICONS (ICON ONLY - NO TEXT)
  // ==========================================
  if (isVerification) {
    switch (type as VerificationType) {
      // 1. Identity Verification: Shield with Check
      case 'identity':
        return (
          <svg viewBox="0 0 24 24" fill="none" className={`${containerSize} text-[#1d9bf0] shrink-0 ${className}`}>
            <circle cx="12" cy="12" r="10" fill="currentColor" fillOpacity="0.16" />
            <path
              d="M12 3.5C7.5 4.5 5 6.5 5 11.5c0 5 4.5 8.5 7 9.5 2.5-1 7-4.5 7-9.5 0-5-2.5-7-7-8z"
              fill="currentColor"
            />
            <path
              d="M8.5 11.5l2.5 2.5 4.5-4.5"
              stroke="#ffffff"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );

      // 2. Church Verification: Church Sanctuary with Check
      case 'church':
        return (
          <svg viewBox="0 0 24 24" fill="none" className={`${containerSize} text-amber-500 shrink-0 ${className}`}>
            <circle cx="12" cy="12" r="10" fill="currentColor" fillOpacity="0.16" />
            <path
              d="M12 2v3m-1.5-1.5h3M6 10l6-4 6 4v10H6V10z"
              fill="currentColor"
            />
            <path
              d="M9 13.5l2 2 4-4"
              stroke="#ffffff"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );

      // 3. Organization Verification: Institution Building with Check
      case 'organization':
        return (
          <svg viewBox="0 0 24 24" fill="none" className={`${containerSize} text-violet-500 shrink-0 ${className}`}>
            <circle cx="12" cy="12" r="10" fill="currentColor" fillOpacity="0.16" />
            <path
              d="M4 20h16M5 20V9l7-4 7 4v11"
              fill="currentColor"
            />
            <path
              d="M9 13l2 2 4-4"
              stroke="#ffffff"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );

      // 4. Cell Leader Verification: Community Group Shield with Check
      case 'cell_leader':
        return (
          <svg viewBox="0 0 24 24" fill="none" className={`${containerSize} text-emerald-500 shrink-0 ${className}`}>
            <circle cx="12" cy="12" r="10" fill="currentColor" fillOpacity="0.16" />
            <path
              d="M12 3a9 9 0 0 0-9 9c0 4.5 4 8 9 9 5-1 9-4.5 9-9a9 9 0 0 0-9-9z"
              fill="currentColor"
            />
            <path
              d="M8.5 12l2.5 2.5 5-5"
              stroke="#ffffff"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );

      // 5. Pastor / Ministry Leader: Cross with Shield Check
      case 'pastor':
        return (
          <svg viewBox="0 0 24 24" fill="none" className={`${containerSize} text-indigo-500 shrink-0 ${className}`}>
            <circle cx="12" cy="12" r="10" fill="currentColor" fillOpacity="0.16" />
            <path
              d="M12 2c-4 1-7 3-7 8 0 5 4 8.5 7 10 3-1.5 7-5 7-10 0-5-3-7-7-8z"
              fill="currentColor"
            />
            <path
              d="M12 6v10M8.5 9.5h7"
              stroke="#ffffff"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );

      // 6. Official CELLHUB: Rosette Emblem with Check
      case 'official':
      default:
        return (
          <svg viewBox="0 0 24 24" fill="none" className={`${containerSize} text-[#1d9bf0] shrink-0 ${className}`}>
            <path
              d="M12 2l2.4 2.2 3.3-.5 1.1 3.1 3 1.5-.7 3.2 2.1 2.5-2.1 2.5.7 3.2-3 1.5-1.1 3.1-3.3-.5L12 22l-2.4-2.2-3.3.5-1.1-3.1-3-1.5.7-3.2L.8 12l2.1-2.5-.7-3.2 3-1.5 1.1-3.1 3.3.5L12 2z"
              fill="currentColor"
            />
            <path
              d="M8.5 12.2l2.4 2.4 4.8-4.8"
              stroke="#ffffff"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );
    }
  }

  // ==========================================
  // ACHIEVEMENT BADGE ICONS (ICON ONLY - NO TEXT)
  // ==========================================
  switch (type as AchievementType) {
    // 1. Prayer: Praying Hands
    case 'prayer':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={`${containerSize} text-amber-500 shrink-0 ${className}`}>
          <circle cx="12" cy="12" r="10.5" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.2" />
          <path
            d="M10 5.5c0-.8.7-1.5 1.5-1.5s1.5.7 1.5 1.5v9h-3v-9zM7 8.5c0-.8.7-1.5 1.5-1.5S10 7.7 10 8.5V15H7V8.5zM14 8.5c0-.8.7-1.5 1.5-1.5s1.5.7 1.5 1.5V15h-3V8.5zM8 17.5c0 1.4 1.8 2.5 4 2.5s4-1.1 4-2.5V15H8v2.5z"
            fill="currentColor"
          />
        </svg>
      );

    // 2. Bible Study: Open Scripture
    case 'bible_study':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={`${containerSize} text-sky-500 shrink-0 ${className}`}>
          <circle cx="12" cy="12" r="10.5" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.2" />
          <path
            d="M12 6.5c-2.5-1.2-5.5-1.2-8 0v11.5c2.5-1 5.5-1 8 0m0-11.5c2.5-1.2 5.5-1.2 8 0v11.5c-2.5-1-5.5-1-8 0m0-11.5v11.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    // 3. Community: Fellowship Group
    case 'community':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={`${containerSize} text-teal-500 shrink-0 ${className}`}>
          <circle cx="12" cy="12" r="10.5" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="12" cy="8" r="2.5" fill="currentColor" />
          <circle cx="6.5" cy="10" r="2" fill="currentColor" />
          <circle cx="17.5" cy="10" r="2" fill="currentColor" />
          <path
            d="M7.5 18c0-2.5 2-4.5 4.5-4.5s4.5 2 4.5 4.5M3.5 18c0-1.8 1.4-3.3 3.2-3.5M20.5 18c0-1.8-1.4-3.3-3.2-3.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    // 4. Encouragement: Heart
    case 'encouragement':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={`${containerSize} text-rose-500 shrink-0 ${className}`}>
          <circle cx="12" cy="12" r="10.5" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.2" />
          <path
            d="M12 17.5l-5.3-5.2a3.8 3.8 0 0 1 0-5.3 3.7 3.7 0 0 1 5.3 0L12 8l0-.1 0 .1 0-.1 5.3-1a3.7 3.7 0 0 1 5.3 5.3L12 17.5z"
            fill="currentColor"
          />
        </svg>
      );

    // 5. Consistency: Holy Flame
    case 'consistency':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={`${containerSize} text-orange-500 shrink-0 ${className}`}>
          <circle cx="12" cy="12" r="10.5" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.2" />
          <path
            d="M12 4c.8 2.2 2.5 3.5 4 5.5 1.5 2 2 4.2 1 6.5-1.2 2.5-3.5 3.5-5 3.5-3.5 0-6.5-2.5-6.5-6.5 0-4 3.5-6.5 6.5-9z"
            fill="currentColor"
          />
          <path
            d="M12 12c.5 1 1.2 1.8 2 2.8.8 1 1 2 .5 3-.5 1-1.5 1.7-2.5 1.7-1.8 0-3.2-1.3-3.2-3.2 0-2 1.8-3.2 3.2-4.3z"
            fill="#ffffff"
          />
        </svg>
      );

    // 6. Faith: Cross of Faith
    case 'faith':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={`${containerSize} text-yellow-500 shrink-0 ${className}`}>
          <circle cx="12" cy="12" r="10.5" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.2" />
          <path
            d="M12 4.5v15M7.5 9h9"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    // 7. Worship: Music Praise Note
    case 'worship':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={`${containerSize} text-purple-500 shrink-0 ${className}`}>
          <circle cx="12" cy="12" r="10.5" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.2" />
          <path
            d="M9 16.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zm11-2a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z"
            fill="currentColor"
          />
          <path
            d="M9 16.5V6.5l11-2v10"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    // 8. Spiritual Growth: Growing Seedling / Vine
    case 'spiritual_growth':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" className={`${containerSize} text-emerald-500 shrink-0 ${className}`}>
          <circle cx="12" cy="12" r="10.5" fill="currentColor" fillOpacity="0.12" stroke="currentColor" strokeWidth="1.2" />
          <path
            d="M12 19V9m0 0c0-3.5 3-5 6-5 0 3-1.5 6-6 6zm0 3c0-3-2.5-4-5-4 0 2.5 1 5 5 4z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
};
