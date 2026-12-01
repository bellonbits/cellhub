import React, { useState } from 'react';
import { SettingsCategoryHeader } from '../components/SettingsCategoryHeader';
import { SettingsGroup } from '../components/SettingsGroup';
import { SettingsRow } from '../components/SettingsRow';
import { SettingsToggle } from '../components/SettingsToggle';
import { SettingsSelect } from '../components/SettingsSelect';
import { HandRaisedIcon, SparklesIcon, LockClosedIcon, BellIcon, HeartIcon } from '@heroicons/react/24/outline';

export const SpiritualLifeSettings: React.FC = () => {
  const [defaultPrayerVisibility, setDefaultPrayerVisibility] = useState('cell');
  const [shareAnsweredTestimonies, setShareAnsweredTestimonies] = useState(true);
  const [journalPasscodeLocked, setJournalPasscodeLocked] = useState(true);
  const [prayerPartnerDiscoverable, setPrayerPartnerDiscoverable] = useState(true);
  const [dailyPrayerReminderTime, setDailyPrayerReminderTime] = useState('06:00');

  return (
    <div className="flex-1 pb-16">
      <SettingsCategoryHeader
        title="Prayer and spiritual life"
        description="Prayer requests, journal privacy, partner matching, and reminders."
        showBackButton
      />

      <div className="space-y-6">
        {/* Prayer Request Visibility */}
        <SettingsGroup title="Prayer Wall Defaults" description="Set your default privacy when creating new prayer requests">
          <div className="p-4 sm:p-5">
            <SettingsSelect
              label="Default prayer request visibility"
              value={defaultPrayerVisibility}
              onChange={setDefaultPrayerVisibility}
              options={[
                { value: 'cell', label: 'Cell Group Only · Recommended for personal requests' },
                { value: 'public', label: 'Community Prayer Wall · Open to all believers' },
                { value: 'partners_only', label: 'Prayer Partners Only · Intimate intercession' }
              ]}
            />
          </div>

          <SettingsRow
            title="Automatically share answered prayer testimonies"
            description="When marking a prayer request as answered, suggest creating a praise testimony for your cell"
            icon={SparklesIcon}
            control={<SettingsToggle checked={shareAnsweredTestimonies} onChange={setShareAnsweredTestimonies} />}
          />
        </SettingsGroup>

        {/* Private Prayer Journal */}
        <SettingsGroup title="Private Devotional Journal" description="Your personal sacred walk and quiet time thoughts">
          <SettingsRow
            title="Private journal security lock"
            description="Personal reflections and chapter study notes are completely private and encrypted"
            icon={LockClosedIcon}
            control={<SettingsToggle checked={journalPasscodeLocked} onChange={setJournalPasscodeLocked} />}
          />
        </SettingsGroup>

        {/* Prayer Partners Matching */}
        <SettingsGroup title="Prayer Partners & Accountability" description="Allow brothers and sisters to discover you in CellHub Connect">
          <SettingsRow
            title="Available for prayer partnership"
            description="Appear in CellHub Connect recommendations for believers seeking weekly prayer accountability"
            icon={HeartIcon}
            control={<SettingsToggle checked={prayerPartnerDiscoverable} onChange={setPrayerPartnerDiscoverable} />}
          />
        </SettingsGroup>

        {/* Daily Prayer Schedule */}
        <SettingsGroup title="Quiet Time & Prayer Reminders" description="Scheduled devotional alerts">
          <div className="p-4 sm:p-5">
            <SettingsSelect
              label="Daily quiet time reminder"
              value={dailyPrayerReminderTime}
              onChange={setDailyPrayerReminderTime}
              options={[
                { value: '05:30', label: '05:30 AM · Early Morning Devotion' },
                { value: '06:00', label: '06:00 AM · Sunrise Quiet Time' },
                { value: '07:00', label: '07:00 AM · Morning Word' },
                { value: '12:00', label: '12:00 PM · Noon Prayer' },
                { value: '21:00', label: '09:00 PM · Evening Reflection' },
                { value: 'none', label: 'Off · No reminders' }
              ]}
            />
          </div>
        </SettingsGroup>
      </div>
    </div>
  );
};
