import React, { useState } from 'react';
import { SettingsCategoryHeader } from '../components/SettingsCategoryHeader';
import { SettingsGroup } from '../components/SettingsGroup';
import { SettingsRow } from '../components/SettingsRow';
import { SettingsToggle } from '../components/SettingsToggle';
import { SettingsSelect } from '../components/SettingsSelect';
import { ChatBubbleLeftRightIcon, CheckIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';

export const MessagesSettings: React.FC = () => {
  const [directMessagePermission, setDirectMessagePermission] = useState('cell_and_partners');
  const [filterMessageRequests, setFilterMessageRequests] = useState(true);
  const [sendReadReceipts, setSendReadReceipts] = useState(true);
  const [allowMediaDMs, setAllowMediaDMs] = useState(true);

  return (
    <div className="flex-1 pb-16">
      <SettingsCategoryHeader
        title="Direct messages"
        description="Manage who can message you, read receipts, and message privacy."
        showBackButton
      />

      <div className="space-y-6">
        {/* Who can message you */}
        <SettingsGroup title="Message Permissions" description="Control who is allowed to send you private prayer and fellowship messages">
          <div className="p-4 sm:p-5">
            <SettingsSelect
              label="Allow message requests from"
              value={directMessagePermission}
              onChange={setDirectMessagePermission}
              options={[
                { value: 'everyone', label: 'Everyone on CELLHUB' },
                { value: 'cell_and_partners', label: 'Cell members and prayer partners only' },
                { value: 'verified_only', label: 'Verified believers only' },
                { value: 'none', label: 'No one · Direct messages closed' }
              ]}
              helperText="People you follow or share a cell group with will always be able to message you."
            />
          </div>
        </SettingsGroup>

        {/* Requests & Filtering */}
        <SettingsGroup title="Message Requests & Safety" description="Automated screening for healthy Christian fellowship">
          <SettingsRow
            title="Filter low-quality message requests"
            description="Hide messages from unverified accounts or accounts flagged for spam"
            icon={ShieldCheckIcon}
            control={<SettingsToggle checked={filterMessageRequests} onChange={setFilterMessageRequests} />}
          />
          <SettingsRow
            title="Allow media attachments"
            description="Permit photos, scripture cards, and audio notes in direct messages"
            control={<SettingsToggle checked={allowMediaDMs} onChange={setAllowMediaDMs} />}
          />
        </SettingsGroup>

        {/* Receipts & Indicators */}
        <SettingsGroup title="Read Receipts" description="Information sent during private conversations">
          <SettingsRow
            title="Send read receipts"
            description="Let the sender know when you've seen their message with double checkmarks"
            icon={CheckIcon}
            control={<SettingsToggle checked={sendReadReceipts} onChange={setSendReadReceipts} />}
          />
        </SettingsGroup>
      </div>
    </div>
  );
};
