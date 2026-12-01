import React, { useState } from 'react';
import { SettingsCategoryHeader } from '../components/SettingsCategoryHeader';
import { SettingsGroup } from '../components/SettingsGroup';
import { SettingsRow } from '../components/SettingsRow';
import { SettingsToggle } from '../components/SettingsToggle';
import { SettingsSelect } from '../components/SettingsSelect';
import { EyeIcon, UserPlusIcon, SignalIcon, BookOpenIcon } from '@heroicons/react/24/outline';

export const AudienceSettings: React.FC = () => {
  const [requireFollowerApproval, setRequireFollowerApproval] = useState(false);
  const [defaultPostAudience, setDefaultPostAudience] = useState('public');
  const [showOnlineStatus, setShowOnlineStatus] = useState(true);
  const [showReadingActivity, setShowReadingActivity] = useState(true);
  const [showCellMembership, setShowCellMembership] = useState(true);

  return (
    <div className="flex-1 pb-16">
      <SettingsCategoryHeader
        title="Audience and visibility"
        description="Manage follower approvals, online presence, and your activity in youth cells."
        showBackButton
      />

      <div className="space-y-6">
        {/* Followers */}
        <SettingsGroup title="Follower Permissions" description="Control how brothers and sisters can follow you">
          <SettingsRow
            title="Require follow requests"
            description="Manually review and approve who can follow your testimonies and cell updates"
            icon={UserPlusIcon}
            control={<SettingsToggle checked={requireFollowerApproval} onChange={setRequireFollowerApproval} />}
          />
        </SettingsGroup>

        {/* Post Audience */}
        <SettingsGroup title="Default Post Visibility" description="Choose who sees your posts by default when creating them">
          <div className="p-4 sm:p-5">
            <SettingsSelect
              label="Default audience for new posts"
              value={defaultPostAudience}
              onChange={setDefaultPostAudience}
              options={[
                { value: 'public', label: 'Public · Anyone on CELLHUB' },
                { value: 'cell', label: 'Cell Group · Only members of your youth cells' },
                { value: 'prayer_partners', label: 'Prayer Partners · Only your connected prayer partners' }
              ]}
              helperText="You can still change the audience on each individual post before publishing."
            />
          </div>
        </SettingsGroup>

        {/* Online Status & Presence */}
        <SettingsGroup title="Fellowship Presence" description="Control when others can see your active presence">
          <SettingsRow
            title="Show online activity status"
            description="Allows cell members and prayer partners to see when you are active on CELLHUB"
            icon={SignalIcon}
            control={<SettingsToggle checked={showOnlineStatus} onChange={setShowOnlineStatus} />}
          />
          <SettingsRow
            title="Show Bible reading progress"
            description="Share your daily scripture chapter reading progress in your cell feed"
            icon={BookOpenIcon}
            control={<SettingsToggle checked={showReadingActivity} onChange={setShowReadingActivity} />}
          />
          <SettingsRow
            title="Display active cell groups on profile"
            description="Show which youth fellowship cells and campus ministries you belong to"
            control={<SettingsToggle checked={showCellMembership} onChange={setShowCellMembership} />}
          />
        </SettingsGroup>
      </div>
    </div>
  );
};
