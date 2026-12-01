import React from 'react';
import { BadgeIcon, VerificationType } from './BadgeIcon';
import { BadgeTooltip } from './BadgeTooltip';

export interface VerificationBadgeProps {
  type?: VerificationType;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showTooltip?: boolean;
  className?: string;
}

const VERIFICATION_METADATA: Record<VerificationType, { title: string; description: string }> = {
  identity: {
    title: 'Verified Believer',
    description: 'Identity confirmed through fellowship verification'
  },
  church: {
    title: 'Verified Church Assembly',
    description: 'Accredited youth church or parish ministry'
  },
  organization: {
    title: 'Verified Christian Ministry',
    description: 'Recognized ministry or campus organization'
  },
  cell_leader: {
    title: 'Verified Cell Leader',
    description: 'Commissioned youth cell fellowship leader'
  },
  pastor: {
    title: 'Verified Pastor / Shepherd',
    description: 'Ordained youth pastor or ministry leader'
  },
  official: {
    title: 'Official CELLHUB',
    description: 'Official platform emblem and moderation council'
  }
};

export const VerificationBadge: React.FC<VerificationBadgeProps> = ({
  type = 'identity',
  size = 'sm',
  showTooltip = true,
  className = ''
}) => {
  const meta = VERIFICATION_METADATA[type] || VERIFICATION_METADATA.identity;

  const iconElement = (
    <BadgeIcon
      type={type}
      isVerification
      size={size}
      className={className}
    />
  );

  if (!showTooltip) return iconElement;

  return (
    <BadgeTooltip content={meta.title} subtext={meta.description}>
      {iconElement}
    </BadgeTooltip>
  );
};
