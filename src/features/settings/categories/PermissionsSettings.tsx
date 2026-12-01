import React, { useState } from 'react';
import { SettingsCategoryHeader } from '../components/SettingsCategoryHeader';
import { SettingsGroup } from '../components/SettingsGroup';
import { SettingsRow } from '../components/SettingsRow';
import { SettingsToggle } from '../components/SettingsToggle';
import {
  CameraIcon,
  MicrophoneIcon,
  MapPinIcon,
  UserGroupIcon,
  ArrowUpTrayIcon,
  CircleStackIcon
} from '@heroicons/react/24/outline';

export const PermissionsSettings: React.FC = () => {
  const [cameraPerm, setCameraPerm] = useState(true);
  const [micPerm, setMicPerm] = useState(true);
  const [locationPerm, setLocationPerm] = useState(false);
  const [contactsPerm, setContactsPerm] = useState(false);
  const [highQualityUploads, setHighQualityUploads] = useState(true);
  const [dataSaver, setDataSaver] = useState(false);

  return (
    <div className="flex-1 pb-16">
      <SettingsCategoryHeader
        title="Data and permissions"
        description="Camera, microphone, location, media quality, and data saver preferences."
        showBackButton
      />

      <div className="space-y-6">
        {/* Hardware & Device Permissions */}
        <SettingsGroup title="Device Permissions" description="Permissions requested by CELLHUB on this browser and device">
          <SettingsRow
            title="Camera"
            description="Used for capturing testimony videos, profile avatars, and cell worship streams"
            icon={CameraIcon}
            control={<SettingsToggle checked={cameraPerm} onChange={setCameraPerm} />}
          />
          <SettingsRow
            title="Microphone"
            description="Used for recording voice prayers and participating in cell audio circles"
            icon={MicrophoneIcon}
            control={<SettingsToggle checked={micPerm} onChange={setMicPerm} />}
          />
          <SettingsRow
            title="Location"
            description="Used exclusively for discovering active youth fellowship cells and campus ministries nearby"
            icon={MapPinIcon}
            control={<SettingsToggle checked={locationPerm} onChange={setLocationPerm} />}
          />
          <SettingsRow
            title="Contacts"
            description="Helps you find brothers and sisters from your church contact book"
            icon={UserGroupIcon}
            control={<SettingsToggle checked={contactsPerm} onChange={setContactsPerm} />}
          />
        </SettingsGroup>

        {/* Data & Media Usage */}
        <SettingsGroup title="Data & Media Usage" description="Control network bandwidth and media upload quality">
          <SettingsRow
            title="High-quality media uploads"
            description="Upload worship videos and photos in full high-definition resolution"
            icon={ArrowUpTrayIcon}
            control={<SettingsToggle checked={highQualityUploads} onChange={setHighQualityUploads} />}
          />
          <SettingsRow
            title="Data Saver"
            description="Automatically lowers video bitrate and disables video autoplay on cellular networks"
            icon={CircleStackIcon}
            control={<SettingsToggle checked={dataSaver} onChange={setDataSaver} />}
          />
        </SettingsGroup>
      </div>
    </div>
  );
};
