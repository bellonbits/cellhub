import React, { useState } from 'react';
import { SettingsCategoryHeader } from '../components/SettingsCategoryHeader';
import { SettingsGroup } from '../components/SettingsGroup';
import { SettingsRow } from '../components/SettingsRow';
import { SettingsSelect } from '../components/SettingsSelect';
import { SettingsTextField } from '../components/SettingsTextField';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import {
  AdjustmentsHorizontalIcon,
  VideoCameraIcon,
  SpeakerXMarkIcon,
  ShieldCheckIcon,
  PlusIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

export const ContentSettings: React.FC = () => {
  const [videoAutoplay, setVideoAutoplay] = useState('wifi_only');
  const [showMutedWordsModal, setShowMutedWordsModal] = useState(false);
  const [newWord, setNewWord] = useState('');
  const [mutedWords, setMutedWords] = useState<string[]>([
    'politics',
    'profanity',
    'scam'
  ]);

  // Content category priorities
  const [preferredCategories, setPreferredCategories] = useState<{ [key: string]: boolean }>({
    'Bible Study': true,
    'Prayer Requests': true,
    'Youth Testimonies': true,
    'Worship & Songs': true,
    'Campus Outreach': true,
    'Discipleship': true
  });

  const toggleCategory = (cat: string) => {
    setPreferredCategories((prev) => ({
      ...prev,
      [cat]: !prev[cat]
    }));
  };

  const handleAddMutedWord = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newWord.trim().toLowerCase();
    if (!clean) return;
    if (!mutedWords.includes(clean)) {
      setMutedWords([...mutedWords, clean]);
    }
    setNewWord('');
  };

  const handleRemoveMutedWord = (word: string) => {
    setMutedWords(mutedWords.filter((w) => w !== word));
  };

  return (
    <div className="flex-1 pb-16">
      <SettingsCategoryHeader
        title="Content preferences"
        description="Christian categories, video autoplay, and muted words across your feed."
        showBackButton
      />

      <div className="space-y-6">
        {/* Feed & Topics */}
        <SettingsGroup title="Fellowship Categories" description="Select the types of Christian content you love seeing most in your feed">
          <div className="p-4 sm:p-5">
            <div className="flex flex-wrap gap-2.5">
              {Object.keys(preferredCategories).map((cat) => {
                const isActive = preferredCategories[cat];
                return (
                  <button
                    key={cat}
                    onClick={() => toggleCategory(cat)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-[#1d9bf0] text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    <span>{cat}</span>
                    {isActive && <span className="text-[10px]">✓</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </SettingsGroup>

        {/* Video Autoplay */}
        <SettingsGroup title="Video Playback" description="Control how fellowship videos and worship clips play in your feed">
          <div className="p-4 sm:p-5">
            <SettingsSelect
              label="Autoplay videos"
              value={videoAutoplay}
              onChange={setVideoAutoplay}
              options={[
                { value: 'always', label: 'On mobile data and Wi-Fi' },
                { value: 'wifi_only', label: 'On Wi-Fi only (Saves data)' },
                { value: 'never', label: 'Never autoplay videos' }
              ]}
              helperText="Videos always start muted by default."
            />
          </div>
        </SettingsGroup>

        {/* Muted Words */}
        <SettingsGroup title="Muted Words & Filters" description="Hide posts containing specific words or sensitive phrases">
          <SettingsRow
            title="Muted words and tags"
            description={`${mutedWords.length} words currently muted from your feed and notifications`}
            icon={SpeakerXMarkIcon}
            onClick={() => setShowMutedWordsModal(true)}
            showChevron
          />
        </SettingsGroup>

        {/* Mandatory Safety Notice */}
        <div className="mx-4 sm:mx-6 p-4 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start gap-3.5">
          <ShieldCheckIcon className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <strong className="text-slate-900 dark:text-white block mb-0.5">Mandatory Community Protection</strong>
            CELLHUB maintains automatic server-side filtering for hate speech, harassment, profanity, and explicit media. These Christ-honoring safety baselines are platform-wide and cannot be disabled.
          </div>
        </div>
      </div>

      {/* Muted Words Modal */}
      <Modal isOpen={showMutedWordsModal} onClose={() => setShowMutedWordsModal(false)} title="Muted Words" maxWidth="sm">
        <div className="space-y-4 pt-2">
          <p className="text-xs text-slate-500 leading-relaxed">
            Posts containing these words or phrases will not appear in your Home feed or notifications.
          </p>

          <form onSubmit={handleAddMutedWord} className="flex gap-2">
            <input
              type="text"
              value={newWord}
              onChange={(e) => setNewWord(e.target.value)}
              placeholder="Add word or phrase..."
              className="flex-1 px-4 py-2 rounded-2xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 outline-none focus:border-[#1d9bf0]"
            />
            <Button type="submit" size="sm" className="rounded-2xl px-4 font-bold">
              <PlusIcon className="w-4 h-4 mr-1" />
              Add
            </Button>
          </form>

          <div className="flex flex-wrap gap-2 pt-2 max-h-56 overflow-y-auto">
            {mutedWords.map((word) => (
              <span
                key={word}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
              >
                <span>{word}</span>
                <button
                  onClick={() => handleRemoveMutedWord(word)}
                  className="hover:text-rose-500 cursor-pointer"
                  aria-label={`Remove ${word}`}
                >
                  <XMarkIcon className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}

            {mutedWords.length === 0 && (
              <div className="py-6 text-center text-xs text-slate-400 w-full">
                No muted words added yet.
              </div>
            )}
          </div>
        </div>
      </Modal>
    </div>
  );
};
