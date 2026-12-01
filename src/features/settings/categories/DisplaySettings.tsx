import React from 'react';
import { SettingsCategoryHeader } from '../components/SettingsCategoryHeader';
import { SettingsGroup } from '../components/SettingsGroup';
import { useStore } from '../../../store/useStore';
import {
  SunIcon,
  MoonIcon,
  SparklesIcon,
  CheckIcon
} from '@heroicons/react/24/outline';

export const DisplaySettings: React.FC = () => {
  const { theme, setTheme } = useStore();

  const themes = [
    {
      id: 'light',
      label: 'Light (Default)',
      description: 'Clean bright background for daytime fellowship',
      icon: SunIcon,
      previewBg: 'bg-white border-slate-200 text-slate-900'
    },
    {
      id: 'dim',
      label: 'Dim (Navy)',
      description: 'Soft twilight dark blue for gentle night reading',
      icon: SparklesIcon,
      previewBg: 'bg-[#15202b] border-[#38444d] text-white'
    },
    {
      id: 'dark',
      label: 'Lights out (Pure Dark)',
      description: 'True black background optimized for OLED displays',
      icon: MoonIcon,
      previewBg: 'bg-black border-slate-800 text-white'
    }
  ] as const;

  const accentColors = [
    { id: 'sky', label: 'CellHub Blue', hex: '#1d9bf0', bg: 'bg-[#1d9bf0]' },
    { id: 'navy', label: 'Royal Navy', hex: '#101B36', bg: 'bg-[#101B36]' },
    { id: 'emerald', label: 'Living Vine', hex: '#10b981', bg: 'bg-emerald-500' },
    { id: 'amber', label: 'Amber Flame', hex: '#f59e0b', bg: 'bg-amber-500' },
    { id: 'violet', label: 'Royal Purple', hex: '#8b5cf6', bg: 'bg-violet-500' }
  ];

  const [selectedAccent, setSelectedAccent] = React.useState('sky');

  return (
    <div className="flex-1 pb-16">
      <SettingsCategoryHeader
        title="Display"
        description="Manage light, dim, and dark themes, accent colors, and font styles."
        showBackButton
      />

      <div className="space-y-6">
        {/* Background Theme */}
        <SettingsGroup title="Background Theme" description="Choose your preferred theme for comfortable day and night reading">
          <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {themes.map((item) => {
              const Icon = item.icon;
              const isSelected = theme === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTheme(item.id)}
                  className={`p-4 rounded-3xl border-2 flex flex-col justify-between text-left transition cursor-pointer relative shadow-xs ${
                    item.previewBg
                  } ${
                    isSelected
                      ? 'border-[#1d9bf0] ring-2 ring-[#1d9bf0]/25'
                      : 'opacity-70 hover:opacity-100 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <Icon className="w-5 h-5 shrink-0" />
                    {isSelected && (
                      <span className="w-5 h-5 rounded-full bg-[#1d9bf0] text-white flex items-center justify-center">
                        <CheckIcon className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="text-sm font-bold">{item.label}</div>
                    <div className="text-[11px] opacity-75 mt-0.5 leading-snug">
                      {item.description}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </SettingsGroup>

        {/* Accent Colors */}
        <SettingsGroup title="Accent Color" description="Select the color used for verification badges, active tabs, and primary buttons">
          <div className="p-4 sm:p-5 flex items-center gap-4 flex-wrap">
            {accentColors.map((color) => {
              const isSelected = selectedAccent === color.id;
              return (
                <button
                  key={color.id}
                  onClick={() => setSelectedAccent(color.id)}
                  className={`w-11 h-11 rounded-full ${color.bg} flex items-center justify-center transition shadow-sm cursor-pointer hover:scale-105 active:scale-95 ${
                    isSelected ? 'ring-3 ring-offset-2 ring-slate-400 dark:ring-offset-black' : ''
                  }`}
                  aria-label={color.label}
                  title={color.label}
                >
                  {isSelected && <CheckIcon className="w-5 h-5 text-white stroke-[3]" />}
                </button>
              );
            })}
          </div>
        </SettingsGroup>
      </div>
    </div>
  );
};
