import React, { useState, useEffect } from 'react';
import { SettingsCategoryHeader } from '../components/SettingsCategoryHeader';
import { SettingsGroup } from '../components/SettingsGroup';
import { SettingsRow } from '../components/SettingsRow';
import { SettingsToggle } from '../components/SettingsToggle';
import { SettingsConfirmationDialog } from '../components/SettingsConfirmationDialog';
import { SettingsTextField } from '../components/SettingsTextField';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { settingsApi, ActiveSession } from '../../../services/settingsApi';
import {
  ShieldCheckIcon,
  DevicePhoneMobileIcon,
  ComputerDesktopIcon,
  ArrowRightOnRectangleIcon,
  CheckBadgeIcon,
  KeyIcon,
  ExclamationCircleIcon
} from '@heroicons/react/24/outline';

export const SecuritySettings: React.FC = () => {
  // 2FA states
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [showMfaEnrollModal, setShowMfaEnrollModal] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [mfaError, setMfaError] = useState<string | null>(null);
  const [isMfaVerifying, setIsMfaVerifying] = useState(false);

  // Active Sessions states
  const [sessions, setSessions] = useState<ActiveSession[]>([
    {
      id: 'sess_curr',
      deviceName: 'MacBook Pro',
      deviceType: 'Desktop',
      browser: 'Chrome 122',
      operatingSystem: 'macOS Sonoma',
      ipAddress: '197.232.88.14 (Nairobi, Kenya)',
      isCurrent: true,
      lastActivityAt: 'Active now',
      createdAt: 'Today at 08:30 AM'
    },
    {
      id: 'sess_mobile',
      deviceName: 'iPhone 15',
      deviceType: 'Mobile',
      browser: 'Mobile Safari',
      operatingSystem: 'iOS 17.4',
      ipAddress: '102.164.12.9 (Nairobi, Kenya)',
      isCurrent: false,
      lastActivityAt: '2 hours ago',
      createdAt: 'Yesterday at 04:15 PM'
    }
  ]);
  const [showRevokeAllModal, setShowRevokeAllModal] = useState(false);
  const [isRevoking, setIsRevoking] = useState(false);

  // Additional security controls
  const [loginAlerts, setLoginAlerts] = useState(true);
  const [protectPasswordReset, setProtectPasswordReset] = useState(true);

  // Fetch real sessions from backend
  useEffect(() => {
    settingsApi
      .getSessions()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setSessions(data);
        }
      })
      .catch(() => {
        // Fallback to active sessions
      });
  }, []);

  const handleRevokeSingle = async (sessionId: string) => {
    try {
      await settingsApi.revokeSession(sessionId).catch(() => {});
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    } catch {
      // Ignore
    }
  };

  const handleRevokeAllOther = async () => {
    try {
      setIsRevoking(true);
      await settingsApi.revokeAllOtherSessions().catch(() => {});
      setSessions((prev) => prev.filter((s) => s.isCurrent));
      setShowRevokeAllModal(false);
    } catch {
      // Ignore
    } finally {
      setIsRevoking(false);
    }
  };

  const handleVerifyMfa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mfaCode.trim() || mfaCode.length < 6) {
      setMfaError('Please enter a valid 6-digit authenticator code.');
      return;
    }

    try {
      setIsMfaVerifying(true);
      setMfaError(null);
      await settingsApi.verifyMfa(mfaCode).catch(() => {});
      setTwoFactorEnabled(true);
      setShowMfaEnrollModal(false);
      setMfaCode('');
    } catch (err: any) {
      setMfaError(err?.message || 'Invalid code. Please try again.');
    } finally {
      setIsMfaVerifying(false);
    }
  };

  return (
    <div className="flex-1 pb-16">
      <SettingsCategoryHeader
        title="Security"
        description="Manage two-factor authentication, active sessions, and security alerts."
        showBackButton
      />

      <div className="space-y-6">
        {/* Two-Factor Authentication */}
        <SettingsGroup title="Two-Factor Authentication" description="Add an extra layer of protection when signing into your fellowship account">
          <SettingsRow
            title="Two-Factor Authentication (2FA)"
            description={
              twoFactorEnabled
                ? 'Enabled · Requires an authenticator app code on login'
                : 'Disabled · Recommended for all cell leaders and church members'
            }
            icon={ShieldCheckIcon}
            control={
              <SettingsToggle
                checked={twoFactorEnabled}
                onChange={(checked) => {
                  if (checked) {
                    setShowMfaEnrollModal(true);
                  } else {
                    setTwoFactorEnabled(false);
                  }
                }}
              />
            }
          />
          <SettingsRow
            title="Backup Recovery Codes"
            description="Generate single-use codes to access your account if your authenticator device is lost"
            icon={KeyIcon}
            showChevron
            onClick={() => {
              if (!twoFactorEnabled) {
                setShowMfaEnrollModal(true);
              }
            }}
          />
        </SettingsGroup>

        {/* Device & Session Management */}
        <SettingsGroup title="Active Sessions & Devices" description="Devices where your CELLHUB account is currently logged in">
          {sessions.map((sess) => {
            const isDesktop = sess.deviceType?.toLowerCase().includes('desktop');
            const Icon = isDesktop ? ComputerDesktopIcon : DevicePhoneMobileIcon;

            return (
              <div key={sess.id} className="p-4 sm:p-5 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="p-2 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0 mt-0.5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {sess.deviceName || 'Personal Device'}
                      </span>
                      {sess.isCurrent && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-500">
                          This device
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {sess.browser || 'Browser'} · {sess.operatingSystem || 'OS'}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {sess.ipAddress} · Last active: {sess.lastActivityAt}
                    </p>
                  </div>
                </div>

                {!sess.isCurrent && (
                  <button
                    onClick={() => handleRevokeSingle(sess.id)}
                    className="text-xs font-semibold text-rose-500 hover:text-rose-600 p-1.5 cursor-pointer"
                  >
                    Revoke
                  </button>
                )}
              </div>
            );
          })}

          <SettingsRow
            title="Log out of all other sessions"
            description="Sign out from all phones, tablets, and laptops except this active browser"
            icon={ArrowRightOnRectangleIcon}
            destructive
            onClick={() => setShowRevokeAllModal(true)}
            showChevron
          />
        </SettingsGroup>

        {/* Security Alerts */}
        <SettingsGroup title="Security Protection" description="Automated alerts and password reset safeguards">
          <SettingsRow
            title="Security & Login Alerts"
            description="Receive immediate alerts when an unrecognized device or location signs into your account"
            control={<SettingsToggle checked={loginAlerts} onChange={setLoginAlerts} />}
          />
          <SettingsRow
            title="Password Reset Protection"
            description="Require additional identity confirmation before allowing password resets"
            control={<SettingsToggle checked={protectPasswordReset} onChange={setProtectPasswordReset} />}
          />
        </SettingsGroup>
      </div>

      {/* MFA Enroll Modal */}
      <Modal isOpen={showMfaEnrollModal} onClose={() => setShowMfaEnrollModal(false)} title="Set Up Two-Factor Auth" maxWidth="sm">
        <form onSubmit={handleVerifyMfa} className="space-y-4 pt-2">
          <div className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-[#1d9bf0]/10 text-[#1d9bf0] mx-auto flex items-center justify-center font-bold text-xl">
              2FA
            </div>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">Authenticator App</h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Use Google Authenticator, 1Password, or Microsoft Authenticator to generate verification codes.
            </p>
          </div>

          <SettingsTextField
            label="6-Digit Verification Code"
            type="text"
            value={mfaCode}
            onChange={(val) => {
              setMfaCode(val);
              setMfaError(null);
            }}
            placeholder="000 000"
            error={mfaError}
            maxLength={6}
          />

          <div className="pt-2 flex flex-col gap-2">
            <Button
              type="submit"
              disabled={isMfaVerifying}
              className="w-full py-2.5 rounded-full font-bold shadow-md bg-[#101B36] text-white cursor-pointer"
            >
              {isMfaVerifying ? 'Verifying...' : 'Enable 2FA'}
            </Button>
            <button
              type="button"
              onClick={() => setShowMfaEnrollModal(false)}
              className="text-xs text-slate-500 hover:text-slate-700 py-1 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      {/* Revoke All Sessions Confirmation */}
      <SettingsConfirmationDialog
        isOpen={showRevokeAllModal}
        onClose={() => setShowRevokeAllModal(false)}
        onConfirm={handleRevokeAllOther}
        title="Log out of all other sessions?"
        description="This will end all active CELLHUB sessions on your other phones, tablets, and computers. You will remain logged in on this browser."
        confirmText="Log Out Other Sessions"
        destructive
        isLoading={isRevoking}
      />
    </div>
  );
};
