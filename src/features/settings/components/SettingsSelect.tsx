import React from 'react';
import { ChevronUpDownIcon } from '@heroicons/react/24/outline';

export interface SettingsSelectOption {
  value: string;
  label: string;
  description?: string;
}

export interface SettingsSelectProps {
  label?: string;
  value: string;
  onChange: (val: string) => void;
  options: SettingsSelectOption[];
  helperText?: string;
  disabled?: boolean;
  id?: string;
}

export const SettingsSelect: React.FC<SettingsSelectProps> = ({
  label,
  value,
  onChange,
  options,
  helperText,
  disabled = false,
  id
}) => {
  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-bold text-slate-700 dark:text-slate-300"
        >
          {label}
        </label>
      )}

      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className={`w-full appearance-none py-2.5 px-4 pr-10 rounded-2xl text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:border-[#1d9bf0] focus:ring-2 focus:ring-[#1d9bf0]/20 outline-none transition cursor-pointer text-slate-900 dark:text-slate-100 ${
            disabled ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
              {opt.label}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400">
          <ChevronUpDownIcon className="w-4 h-4" />
        </div>
      </div>

      {helperText && (
        <p className="text-xs text-slate-400 dark:text-slate-500">{helperText}</p>
      )}
    </div>
  );
};
