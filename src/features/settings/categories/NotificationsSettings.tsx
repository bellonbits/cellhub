import React, { useState, useEffect } from 'react';
import { SettingsCategoryHeader } from '../components/SettingsCategoryHeader';
import { SettingsGroup } from '../components/SettingsGroup';
import { SettingsRow } from '../components/SettingsRow';
import { SettingsToggle } from '../components/SettingsToggle';
import { SettingsLoadingState } from '../components/SettingsLoadingState';
import { settingsApi, NotificationPreferences } from '../../../services/settingsApi';
import {
  BellIcon,
  EnvelopeIcon,
  DevicePhoneMobileIcon,
  HandRaisedIcon,
  UserGroupIcon,
  ChatBubbleLeftRightIcon,
  HeartIcon,
  CalendarIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

export const NotificationsSettings: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  const [prefs, setPrefs] = useState<NotificationPreferences>({
    pushNotifications: true,
    emailNotifications: true,
    inAppNotifications: true,
    prayerUpdates: true,
    cellAlerts: true,
    messageAlerts: true,
    commentAlerts: true,
    reactionAlerts: true,
    announcementAlerts: true
  });

  // Load from backend
  useEffect(() => {
    settingsApi
      .getNotificationPreferences()
      .then((data) => {
        if (data) setPrefs((prev) => ({ ...prev, ...data }));
      })
      .catch(() => {
        // Fallback to defaults
      })
      .finally(() => setLoading(false));
  }, []);

  const updatePref = async (key: keyof NotificationPreferences, value: boolean) => {
    const updated = { ...prefs, [key]: value };
    setPrefs(updated);

    try {
      setSaveStatus('Saving...');
      await settingsApi.updateNotificationPreferences({ [key]: value }).catch(() => {});
      setSaveStatus('Saved');
      setTimeout(() => setSaveStatus(null), 1500);
    } catch {
      setSaveStatus('Failed to sync');
    }
  };

  if (loading) {
    return <SettingsLoadingState message="Loading notification preferences..." />;
  }

  return (
    <div className="flex-1 pb-16">
      <SettingsCategoryHeader
        title="Notifications"
        description="Select the kinds of prayer, message, and community notifications you receive."
        showBackButton
        actions={
          saveStatus && (
            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full">
              <CheckCircleIcon className="w-4 h-4" />
              <span>{saveStatus}</span>
            </div>
          )
        }
      />

      <div className="space-y-6">
        {/* Delivery Channels */}
        <SettingsGroup title="Notification Channels" description="Where you want to receive alerts">
          <SettingsRow
            title="Push Notifications"
            description="Receive immediate notifications on your mobile device and desktop browser"
            icon={DevicePhoneMobileIcon}
            control={
              <SettingsToggle
                checked={prefs.pushNotifications}
                onChange={(val) => updatePref('pushNotifications', val)}
              />
            }
          />
          <SettingsRow
            title="Email Notifications"
            description="Receive weekly fellowship summaries, cell announcements, and important alerts"
            icon={EnvelopeIcon}
            control={
              <SettingsToggle
                checked={prefs.emailNotifications}
                onChange={(val) => updatePref('emailNotifications', val)}
              />
            }
          />
          <SettingsRow
            title="In-App Activity Notifications"
            description="Show updates inside the notification bell drawer on CELLHUB"
            icon={BellIcon}
            control={
              <SettingsToggle
                checked={prefs.inAppNotifications}
                onChange={(val) => updatePref('inAppNotifications', val)}
              />
            }
          />
        </SettingsGroup>

        {/* Fellowship & Prayer Activities */}
        <SettingsGroup title="Fellowship & Prayer Alerts" description="Select which fellowship moments notify you">
          <SettingsRow
            title="Prayer Requests & Intercession"
            description="When someone joins in prayer for your request or posts a praise report"
            icon={HandRaisedIcon}
            control={
              <SettingsToggle
                checked={prefs.prayerUpdates}
                onChange={(val) => updatePref('prayerUpdates', val)}
              />
            }
          />
          <SettingsRow
            title="Youth Cell & Community Reminders"
            description="Weekly cell meeting schedules, prayer circle reminders, and leader announcements"
            icon={UserGroupIcon}
            control={
              <SettingsToggle
                checked={prefs.cellAlerts}
                onChange={(val) => updatePref('cellAlerts', val)}
              />
            }
          />
          <SettingsRow
            title="Direct Messages & Accountability"
            description="When a prayer partner or cell leader sends you an encouraging message"
            icon={ChatBubbleLeftRightIcon}
            control={
              <SettingsToggle
                checked={prefs.messageAlerts}
                onChange={(val) => updatePref('messageAlerts', val)}
              />
            }
          />
          <SettingsRow
            title="Comments & Encouraging Replies"
            description="When someone responds with scripture or encouragement on your testimony"
            control={
              <SettingsToggle
                checked={prefs.commentAlerts ?? true}
                onChange={(val) => updatePref('commentAlerts', val)}
              />
            }
          />
          <SettingsRow
            title="Likes & Prayer Bursts"
            description="When brothers and sisters stand in agreement with your post"
            icon={HeartIcon}
            control={
              <SettingsToggle
                checked={prefs.reactionAlerts ?? true}
                onChange={(val) => updatePref('reactionAlerts', val)}
              />
            }
          />
          <SettingsRow
            title="Gatherings & Events"
            description="Invitations to campus worship nights, retreats, and prayer walks"
            icon={CalendarIcon}
            control={
              <SettingsToggle
                checked={prefs.announcementAlerts ?? true}
                onChange={(val) => updatePref('announcementAlerts', val)}
              />
            }
          />
        </SettingsGroup>
      </div>
    </div>
  );
};
