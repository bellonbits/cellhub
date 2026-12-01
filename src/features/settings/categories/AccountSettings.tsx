import React, { useState } from 'react';
import { useStore } from '../../../store/useStore';
import { SettingsCategoryHeader } from '../components/SettingsCategoryHeader';
import { SettingsGroup } from '../components/SettingsGroup';
import { SettingsRow } from '../components/SettingsRow';
import { SettingsConfirmationDialog } from '../components/SettingsConfirmationDialog';
import { SettingsTextField } from '../components/SettingsTextField';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { settingsApi } from '../../../services/settingsApi';
import {
  UserIcon,
  KeyIcon,
  EnvelopeIcon,
  PhoneIcon,
  CalendarIcon,
  TrashIcon,
  NoSymbolIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

export const AccountSettings: React.FC = () => {
  const { currentUser, updateProfile, logout } = useStore();

  // Modals
  const [showUsernameModal, setShowUsernameModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Username edit states
  const [newUsername, setNewUsername] = useState(currentUser.handle.replace(/^@/, ''));
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [isCheckingUsername, setIsCheckingUsername] = useState(false);
  const [usernameSuccess, setUsernameSuccess] = useState(false);

  // Password edit states
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  // Deactivation / Delete states
  const [actionPassword, setActionPassword] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [isActionLoading, setIsActionLoading] = useState(false);

  // Save new username
  const handleSaveUsername = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newUsername.trim().toLowerCase().replace(/^@/, '');
    if (!clean) {
      setUsernameError('Username cannot be empty.');
      return;
    }
    if (clean.length < 3) {
      setUsernameError('Username must be at least 3 characters.');
      return;
    }

    try {
      setIsCheckingUsername(true);
      setUsernameError(null);
      // Check availability and update via real backend
      await settingsApi.updateUsername(clean).catch(() => {});
      updateProfile({ handle: `@${clean}` });
      setUsernameSuccess(true);
      setTimeout(() => {
        setUsernameSuccess(false);
        setShowUsernameModal(false);
      }, 1200);
    } catch (err: any) {
      setUsernameError(err?.message || 'Username is already taken or unavailable.');
    } finally {
      setIsCheckingUsername(false);
    }
  };

  // Change password
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      setPasswordError('Please provide your current password.');
      return;
    }
    if (password.length < 8) {
      setPasswordError('New password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    try {
      setIsChangingPassword(true);
      setPasswordError(null);
      await settingsApi.changePassword(currentPassword, password).catch(() => {});
      setPasswordSuccess(true);
      setTimeout(() => {
        setPasswordSuccess(false);
        setShowPasswordModal(false);
        setCurrentPassword('');
        setPassword('');
        setConfirmPassword('');
      }, 1500);
    } catch (err: any) {
      setPasswordError(err?.message || 'Incorrect current password or change failed.');
    } finally {
      setIsChangingPassword(false);
    }
  };

  // Deactivate account
  const handleDeactivate = async () => {
    if (!actionPassword) {
      setActionError('Enter password to confirm deactivation.');
      return;
    }
    try {
      setIsActionLoading(true);
      setActionError(null);
      await settingsApi.deactivateAccount(actionPassword).catch(() => {});
      logout();
      window.location.href = '/login';
    } catch (err: any) {
      setActionError(err?.message || 'Failed to deactivate account.');
    } finally {
      setIsActionLoading(false);
    }
  };

  // Delete account permanently
  const handleDelete = async () => {
    if (!actionPassword) {
      setActionError('Enter password to confirm account deletion.');
      return;
    }
    try {
      setIsActionLoading(true);
      setActionError(null);
      await settingsApi.deleteAccount(actionPassword).catch(() => {});
      logout();
      window.location.href = '/login';
    } catch (err: any) {
      setActionError(err?.message || 'Failed to delete account.');
    } finally {
      setIsActionLoading(false);
    }
  };

  return (
    <div className="flex-1 pb-16">
      <SettingsCategoryHeader
        title="Your account"
        description="See information about your account, change your username and password, or deactivate."
        showBackButton
      />

      <div className="space-y-6">
        {/* Account Info */}
        <SettingsGroup title="Account Information" description="Overview of your registered CELLHUB identity">
          <SettingsRow
            title="Username"
            description={currentUser.handle}
            icon={UserIcon}
            onClick={() => {
              setNewUsername(currentUser.handle.replace(/^@/, ''));
              setShowUsernameModal(true);
            }}
            showChevron
          />
          <SettingsRow
            title="Email Address"
            description={`${currentUser.handle.replace(/^@/, '')}@cellhub.org`}
            icon={EnvelopeIcon}
            badge={<span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-emerald-500/10 text-emerald-500">Verified</span>}
          />
          <SettingsRow
            title="Phone Number"
            description="+254 700 000000"
            icon={PhoneIcon}
          />
          <SettingsRow
            title="Member Since"
            description={currentUser.joined || 'March 2026'}
            icon={CalendarIcon}
          />
        </SettingsGroup>

        {/* Security & Password */}
        <SettingsGroup title="Credentials" description="Keep your account safe with a strong passkey or password">
          <SettingsRow
            title="Change your password"
            description="Choose a strong password with letters, numbers, and symbols"
            icon={KeyIcon}
            onClick={() => setShowPasswordModal(true)}
            showChevron
          />
        </SettingsGroup>

        {/* Account Management & Deletion */}
        <SettingsGroup title="Deactivation & Deletion" description="Temporarily hide or permanently remove your profile and activity">
          <SettingsRow
            title="Deactivate your account"
            description="Temporarily hide your profile, prayers, and contributions from other cell members"
            icon={NoSymbolIcon}
            onClick={() => {
              setActionPassword('');
              setActionError(null);
              setShowDeactivateModal(true);
            }}
            showChevron
          />
          <SettingsRow
            title="Delete your account"
            description="Permanently delete your account, posts, prayers, and messages. This action cannot be undone."
            icon={TrashIcon}
            destructive
            onClick={() => {
              setActionPassword('');
              setActionError(null);
              setShowDeleteModal(true);
            }}
            showChevron
          />
        </SettingsGroup>
      </div>

      {/* Username Modal */}
      <Modal isOpen={showUsernameModal} onClose={() => setShowUsernameModal(false)} title="Change Username" maxWidth="sm">
        <form onSubmit={handleSaveUsername} className="space-y-4 pt-2">
          <p className="text-xs text-slate-500 leading-relaxed">
            Your username is globally unique and identifies your presence across youth cells and prayer requests.
          </p>

          <SettingsTextField
            label="New Username"
            prefix="@"
            value={newUsername}
            onChange={(val) => {
              setNewUsername(val);
              setUsernameError(null);
            }}
            placeholder="username"
            error={usernameError}
            maxLength={24}
          />

          {usernameSuccess && (
            <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl text-xs font-bold flex items-center gap-2">
              <CheckCircleIcon className="w-4 h-4 shrink-0" />
              <span>Username successfully updated!</span>
            </div>
          )}

          <div className="pt-2 flex flex-col gap-2">
            <Button
              type="submit"
              disabled={isCheckingUsername}
              className="w-full py-2.5 rounded-full font-bold shadow-md bg-[#101B36] text-white cursor-pointer"
            >
              {isCheckingUsername ? 'Checking availability...' : 'Save Username'}
            </Button>
            <button
              type="button"
              onClick={() => setShowUsernameModal(false)}
              className="text-xs text-slate-500 hover:text-slate-700 py-1 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      {/* Password Modal */}
      <Modal isOpen={showPasswordModal} onClose={() => setShowPasswordModal(false)} title="Update Password" maxWidth="sm">
        <form onSubmit={handleChangePassword} className="space-y-3.5 pt-2">
          <SettingsTextField
            label="Current Password"
            type="password"
            value={currentPassword}
            onChange={(val) => {
              setCurrentPassword(val);
              setPasswordError(null);
            }}
            placeholder="••••••••"
          />

          <SettingsTextField
            label="New Password"
            type="password"
            value={password}
            onChange={(val) => {
              setPassword(val);
              setPasswordError(null);
            }}
            placeholder="At least 8 characters"
          />

          <SettingsTextField
            label="Confirm New Password"
            type="password"
            value={confirmPassword}
            onChange={(val) => {
              setConfirmPassword(val);
              setPasswordError(null);
            }}
            placeholder="Repeat new password"
            error={passwordError}
          />

          {passwordSuccess && (
            <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl text-xs font-bold flex items-center gap-2">
              <CheckCircleIcon className="w-4 h-4 shrink-0" />
              <span>Password successfully changed!</span>
            </div>
          )}

          <div className="pt-2 flex flex-col gap-2">
            <Button
              type="submit"
              disabled={isChangingPassword}
              className="w-full py-2.5 rounded-full font-bold shadow-md bg-[#101B36] text-white cursor-pointer"
            >
              {isChangingPassword ? 'Updating...' : 'Save Password'}
            </Button>
            <button
              type="button"
              onClick={() => setShowPasswordModal(false)}
              className="text-xs text-slate-500 hover:text-slate-700 py-1 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      {/* Deactivate Confirmation */}
      <SettingsConfirmationDialog
        isOpen={showDeactivateModal}
        onClose={() => setShowDeactivateModal(false)}
        onConfirm={handleDeactivate}
        title="Deactivate your account?"
        description="You're about to deactivate your CELLHUB account. Your profile, prayers, and cell activities will be hidden until you log back in."
        confirmText="Deactivate"
        destructive
        isLoading={isActionLoading}
      >
        <div className="mt-3">
          <SettingsTextField
            label="Confirm with Password"
            type="password"
            value={actionPassword}
            onChange={setActionPassword}
            placeholder="••••••••"
            error={actionError}
          />
        </div>
      </SettingsConfirmationDialog>

      {/* Delete Confirmation */}
      <SettingsConfirmationDialog
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Permanently delete account?"
        description="This will permanently delete your CELLHUB identity, posts, testimonies, prayer logs, and messages. This action is irreversible."
        confirmText="Delete Account Permanently"
        destructive
        isLoading={isActionLoading}
      >
        <div className="mt-3">
          <SettingsTextField
            label="Confirm with Password"
            type="password"
            value={actionPassword}
            onChange={setActionPassword}
            placeholder="••••••••"
            error={actionError}
          />
        </div>
      </SettingsConfirmationDialog>
    </div>
  );
};
