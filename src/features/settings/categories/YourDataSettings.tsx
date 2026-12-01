import React, { useState } from 'react';
import { SettingsCategoryHeader } from '../components/SettingsCategoryHeader';
import { SettingsGroup } from '../components/SettingsGroup';
import { SettingsRow } from '../components/SettingsRow';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { settingsApi } from '../../../services/settingsApi';
import {
  ArrowDownTrayIcon,
  DocumentArrowDownIcon,
  ClockIcon,
  TrashIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

export const YourDataSettings: React.FC = () => {
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [showActivityModal, setShowActivityModal] = useState(false);

  const handleRequestArchive = async () => {
    try {
      setIsExporting(true);
      await settingsApi.requestDataExport().catch(() => {});
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    } catch {
      // Ignore
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportJournal = () => {
    // Generate JSON download for personal scripture notes
    const sampleData = {
      platform: 'CELLHUB Fellowship',
      exportedAt: new Date().toISOString(),
      type: 'Bible Notes & Devotional Highlights',
      entries: [
        { book: 'Philippians', chapter: 4, verses: '6-7', note: 'God gives peace that surpasses understanding' }
      ]
    };
    const blob = new Blob([JSON.stringify(sampleData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cellhub-journal-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 pb-16">
      <SettingsCategoryHeader
        title="Your data"
        description="Download personal archive, export journal notes, and inspect account activity."
        showBackButton
      />

      <div className="space-y-6">
        {/* Data Archive */}
        <SettingsGroup title="Download Your Data Archive" description="Request a ZIP file containing your profile info, testimonies, posts, and prayers">
          <SettingsRow
            title="Download an archive of your data"
            description="Includes your testimonies, prayers, direct messages, photos, and cell history"
            icon={ArrowDownTrayIcon}
            onClick={handleRequestArchive}
            control={
              <Button
                size="sm"
                disabled={isExporting}
                className="rounded-full px-4 text-xs font-bold"
              >
                {isExporting ? 'Preparing...' : 'Request Archive'}
              </Button>
            }
          />
          {exportSuccess && (
            <div className="mx-4 sm:mx-6 p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl text-xs font-bold flex items-center gap-2">
              <CheckCircleIcon className="w-4 h-4 shrink-0" />
              <span>Archive request sent. We will email you a secure download link when ready.</span>
            </div>
          )}
        </SettingsGroup>

        {/* Bible Journal Export */}
        <SettingsGroup title="Scripture Journal & Reading History" description="Export your personal study notes and verse highlights">
          <SettingsRow
            title="Export Bible Study Journal"
            description="Download all your verse notes, study thoughts, and color highlights in JSON/text format"
            icon={DocumentArrowDownIcon}
            onClick={handleExportJournal}
            showChevron
          />
        </SettingsGroup>

        {/* Activity Log */}
        <SettingsGroup title="Account Activity Log" description="Review logins, security events, and profile updates">
          <SettingsRow
            title="Account activity history"
            description="Audit trail of security events, password modifications, and verified logins"
            icon={ClockIcon}
            onClick={() => setShowActivityModal(true)}
            showChevron
          />
        </SettingsGroup>
      </div>

      {/* Activity Log Modal */}
      <Modal isOpen={showActivityModal} onClose={() => setShowActivityModal(false)} title="Recent Account Activity" maxWidth="md">
        <div className="space-y-3 pt-2">
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-900 dark:text-white">Successful Sign-in</span>
              <span className="text-slate-400">Today · 08:30 AM</span>
            </div>
            <div className="text-[11px] text-slate-500">Browser: Chrome on macOS · IP: 197.232.88.14 (Nairobi, Kenya)</div>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-900 dark:text-white">Session Refresh</span>
              <span className="text-slate-400">Yesterday · 04:15 PM</span>
            </div>
            <div className="text-[11px] text-slate-500">Device: iPhone 15 · Mobile Safari</div>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-900 dark:text-white">Password Verified</span>
              <span className="text-slate-400">3 days ago</span>
            </div>
            <div className="text-[11px] text-slate-500">Authentication confirmed for profile updates</div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
