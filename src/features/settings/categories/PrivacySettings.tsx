import React, { useState } from 'react';
import { SettingsCategoryHeader } from '../components/SettingsCategoryHeader';
import { SettingsGroup } from '../components/SettingsGroup';
import { SettingsRow } from '../components/SettingsRow';
import { SettingsToggle } from '../components/SettingsToggle';
import { SettingsSelect } from '../components/SettingsSelect';
import { Modal } from '../../../components/ui/Modal';
import { settingsApi } from '../../../services/settingsApi';
import {
  LockClosedIcon,
  NoSymbolIcon,
  SpeakerXMarkIcon,
  AtSymbolIcon,
  EyeIcon,
  FlagIcon
} from '@heroicons/react/24/outline';

export const PrivacySettings: React.FC = () => {
  const [isPrivate, setIsPrivate] = useState(false);
  const [discoverableByEmail, setDiscoverableByEmail] = useState(true);
  const [discoverableByPhone, setDiscoverableByPhone] = useState(false);
  const [mentionsPermission, setMentionsPermission] = useState('followers');
  const [taggingPermission, setTaggingPermission] = useState('cell');

  // Modals for Blocked & Muted lists
  const [showBlockedModal, setShowBlockedModal] = useState(false);
  const [showMutedModal, setShowMutedModal] = useState(false);

  // Mock list of blocked users
  const [blockedUsers, setBlockedUsers] = useState([
    { id: 'b1', name: 'Anonymous Spammer', handle: '@spammer123' }
  ]);
  const [mutedUsers, setMutedUsers] = useState([
    { id: 'm1', name: 'Noisy Cell Member', handle: '@noisy_fellow' }
  ]);

  const handleTogglePrivate = (val: boolean) => {
    setIsPrivate(val);
    settingsApi.updatePrivacySettings({ isPrivate: val }).catch(() => {});
  };

  const handleUnblock = (id: string) => {
    settingsApi.unblockUser(id).catch(() => {});
    setBlockedUsers((prev) => prev.filter((u) => u.id !== id));
  };

  const handleUnmute = (id: string) => {
    setMutedUsers((prev) => prev.filter((u) => u.id !== id));
  };

  return (
    <div className="flex-1 pb-16">
      <SettingsCategoryHeader
        title="Privacy and safety"
        description="Manage what information you see and share on CELLHUB."
        showBackButton
      />

      <div className="space-y-6">
        {/* Account Privacy */}
        <SettingsGroup title="Account Privacy" description="Control who can see your testimonies and cell activities">
          <SettingsRow
            title="Private Account"
            description="When enabled, only people in your approved fellowship circle can see your testimonies, prayers, and profile details."
            icon={LockClosedIcon}
            control={<SettingsToggle checked={isPrivate} onChange={handleTogglePrivate} />}
          />
        </SettingsGroup>

        {/* Discoverability */}
        <SettingsGroup title="Discoverability and Contacts" description="Control how brethren and cell leaders can find you">
          <SettingsRow
            title="Discoverable by email address"
            description="Allow members who have your email address to find and connect with you on CELLHUB."
            control={<SettingsToggle checked={discoverableByEmail} onChange={setDiscoverableByEmail} />}
          />
          <SettingsRow
            title="Discoverable by phone number"
            description="Allow members of your local church who have your phone number to find you."
            control={<SettingsToggle checked={discoverableByPhone} onChange={setDiscoverableByPhone} />}
          />
        </SettingsGroup>

        {/* Mentions & Tagging */}
        <SettingsGroup title="Mentions and Tagging" description="Choose who can tag or @mention you in posts and prayers">
          <div className="p-4 sm:p-5">
            <SettingsSelect
              label="Who can mention you"
              value={mentionsPermission}
              onChange={setMentionsPermission}
              options={[
                { value: 'everyone', label: 'Everyone across CELLHUB' },
                { value: 'followers', label: 'People you follow & connect with' },
                { value: 'cell', label: 'Members of your youth cell only' },
                { value: 'none', label: 'No one' }
              ]}
              helperText="Determines who can mention @yourhandle in testimonies, comments, and discussions."
            />
          </div>

          <div className="p-4 sm:p-5 pt-0">
            <SettingsSelect
              label="Who can tag you in scripture & photos"
              value={taggingPermission}
              onChange={setTaggingPermission}
              options={[
                { value: 'everyone', label: 'Anyone' },
                { value: 'cell', label: 'Cell & community members only' },
                { value: 'none', label: 'Off · No tagging allowed' }
              ]}
            />
          </div>
        </SettingsGroup>

        {/* Safety & Muting */}
        <SettingsGroup title="Mute and Block" description="Manage accounts you have blocked or muted">
          <SettingsRow
            title="Blocked accounts"
            description={`${blockedUsers.length} blocked`}
            icon={NoSymbolIcon}
            onClick={() => setShowBlockedModal(true)}
            showChevron
          />
          <SettingsRow
            title="Muted accounts"
            description={`${mutedUsers.length} muted`}
            icon={SpeakerXMarkIcon}
            onClick={() => setShowMutedModal(true)}
            showChevron
          />
        </SettingsGroup>
      </div>

      {/* Blocked Users Modal */}
      <Modal isOpen={showBlockedModal} onClose={() => setShowBlockedModal(false)} title="Blocked Accounts" maxWidth="sm">
        <div className="space-y-3 pt-2">
          {blockedUsers.map((user) => (
            <div key={user.id} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">{user.name}</div>
                <div className="text-xs text-slate-400">{user.handle}</div>
              </div>
              <button
                onClick={() => handleUnblock(user.id)}
                className="px-3 py-1 rounded-full text-xs font-bold border border-rose-500/40 text-rose-500 hover:bg-rose-500/10 cursor-pointer"
              >
                Unblock
              </button>
            </div>
          ))}

          {blockedUsers.length === 0 && (
            <div className="py-8 text-center text-xs text-slate-400">
              You haven't blocked any accounts.
            </div>
          )}
        </div>
      </Modal>

      {/* Muted Users Modal */}
      <Modal isOpen={showMutedModal} onClose={() => setShowMutedModal(false)} title="Muted Accounts" maxWidth="sm">
        <div className="space-y-3 pt-2">
          {mutedUsers.map((user) => (
            <div key={user.id} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">{user.name}</div>
                <div className="text-xs text-slate-400">{user.handle}</div>
              </div>
              <button
                onClick={() => handleUnmute(user.id)}
                className="px-3 py-1 rounded-full text-xs font-bold border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Unmute
              </button>
            </div>
          ))}

          {mutedUsers.length === 0 && (
            <div className="py-8 text-center text-xs text-slate-400">
              You haven't muted any accounts.
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};
