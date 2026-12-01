import React, { useState } from 'react';
import { SettingsCategoryHeader } from '../components/SettingsCategoryHeader';
import { SettingsGroup } from '../components/SettingsGroup';
import { SettingsRow } from '../components/SettingsRow';
import { SettingsToggle } from '../components/SettingsToggle';
import { SettingsSelect } from '../components/SettingsSelect';
import { UserGroupIcon, EnvelopeOpenIcon, MegaphoneIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';

export const CommunitiesSettings: React.FC = () => {
  const [invitationsAllowed, setInvitationsAllowed] = useState('leaders_only');
  const [membershipVisibility, setMembershipVisibility] = useState('cell_only');
  const [urgentAnnouncements, setUrgentAnnouncements] = useState(true);
  const [allowCoLeaderInvites, setAllowCoLeaderInvites] = useState(true);

  return (
    <div className="flex-1 pb-16">
      <SettingsCategoryHeader
        title="Communities and cells"
        description="Membership visibility, cell invitations, and announcements."
        showBackButton
      />

      <div className="space-y-6">
        {/* Cell Invitations */}
        <SettingsGroup title="Cell Invitations" description="Manage who can invite you to youth cells and small groups">
          <div className="p-4 sm:p-5">
            <SettingsSelect
              label="Allow invitations from"
              value={invitationsAllowed}
              onChange={setInvitationsAllowed}
              options={[
                { value: 'everyone', label: 'Any member of CELLHUB' },
                { value: 'leaders_only', label: 'Verified cell leaders and pastors only' },
                { value: 'friends_only', label: 'Connected prayer partners only' },
                { value: 'none', label: 'Off · Do not allow invitations' }
              ]}
              helperText="You can accept or decline any cell invitation at any time."
            />
          </div>
        </SettingsGroup>

        {/* Membership Visibility */}
        <SettingsGroup title="Membership Visibility" description="Control who can see the cells you belong to">
          <div className="p-4 sm:p-5">
            <SettingsSelect
              label="Who can see your cell groups"
              value={membershipVisibility}
              onChange={setMembershipVisibility}
              options={[
                { value: 'public', label: 'Public · Anyone on CELLHUB' },
                { value: 'cell_only', label: 'Fellow members in your local church' },
                { value: 'hidden', label: 'Only you · Hidden on your profile' }
              ]}
            />
          </div>
        </SettingsGroup>

        {/* Announcements & Leadership */}
        <SettingsGroup title="Announcements & Roles" description="Leader broadcasts and group responsibilities">
          <SettingsRow
            title="Urgent Cell Alerts & Prayer Calls"
            description="High-priority push notifications when your cell leader calls an emergency prayer session"
            icon={MegaphoneIcon}
            control={<SettingsToggle checked={urgentAnnouncements} onChange={setUrgentAnnouncements} />}
          />
          <SettingsRow
            title="Cell Leadership Opportunities"
            description="Allow pastors to contact you for assistant leader or worship coordinator roles"
            icon={ShieldCheckIcon}
            control={<SettingsToggle checked={allowCoLeaderInvites} onChange={setAllowCoLeaderInvites} />}
          />
        </SettingsGroup>
      </div>
    </div>
  );
};
