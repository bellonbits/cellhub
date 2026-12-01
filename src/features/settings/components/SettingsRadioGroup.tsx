import React from 'react';

export interface SettingsRadioOption {
  value: string;
  label: string;
  description?: string;
  badge?: string;
}

export interface SettingsRadioGroupProps {
  value: string;
  onChange: (val: string) => void;
  options: SettingsRadioOption[];
  disabled?: boolean;
}

export const SettingsRadioGroup: React.FC<SettingsRadioGroupProps> = ({
  value,
  onChange,
  options,
  disabled = false
}) => {
  return (
    <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
      {options.map((opt) => {
        const isSelected = value === opt.value;
        return (
          <label
            key={opt.value}
            onClick={() => {
              if (!disabled) onChange(opt.value);
            }}
            className={`flex items-start justify-between p-4 sm:p-5 cursor-pointer transition hover:bg-slate-50 dark:hover:bg-slate-900/50 ${
              disabled ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            <div className="pr-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {opt.label}
                </span>
                {opt.badge && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#1d9bf0]/10 text-[#1d9bf0]">
                    {opt.badge}
                  </span>
                )}
              </div>
              {opt.description && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  {opt.description}
                </p>
              )}
            </div>

            <div className="pt-0.5 shrink-0">
              <div
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition ${
                  isSelected
                    ? 'border-[#1d9bf0] bg-[#1d9bf0]'
                    : 'border-slate-300 dark:border-slate-600 bg-transparent'
                }`}
              >
                {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
              </div>
            </div>
          </label>
        );
      })}
    </div>
  );
};
