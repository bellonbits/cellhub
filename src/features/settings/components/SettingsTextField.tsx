import React, { useState } from 'react';
import { EyeIcon, EyeSlashIcon, XCircleIcon } from '@heroicons/react/24/outline';

export interface SettingsTextFieldProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  type?: 'text' | 'email' | 'password' | 'tel';
  placeholder?: string;
  helperText?: string;
  error?: string | null;
  disabled?: boolean;
  prefix?: string;
  maxLength?: number;
  id?: string;
  autoComplete?: string;
}

export const SettingsTextField: React.FC<SettingsTextFieldProps> = ({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  helperText,
  error,
  disabled = false,
  prefix,
  maxLength,
  id,
  autoComplete
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const effectiveType = isPassword ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="space-y-1.5 w-full">
      <div className="flex items-center justify-between">
        <label
          htmlFor={id}
          className="block text-xs font-bold text-slate-700 dark:text-slate-300"
        >
          {label}
        </label>
        {maxLength && (
          <span className="text-[11px] text-slate-400">
            {value.length}/{maxLength}
          </span>
        )}
      </div>

      <div className="relative flex items-center">
        {prefix && (
          <span className="absolute left-3.5 text-sm font-semibold text-slate-400 select-none">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type={effectiveType}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          maxLength={maxLength}
          autoComplete={autoComplete}
          className={`w-full py-2.5 rounded-2xl text-sm bg-slate-50 dark:bg-slate-900 border transition outline-none ${
            prefix ? 'pl-8 pr-10' : isPassword ? 'px-4 pr-10' : 'px-4 pr-9'
          } ${
            error
              ? 'border-rose-500 focus:ring-2 focus:ring-rose-500/20'
              : 'border-slate-200 dark:border-slate-800 focus:border-[#1d9bf0] focus:ring-2 focus:ring-[#1d9bf0]/20'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        />

        {value && !disabled && !isPassword && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute right-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 cursor-pointer"
            aria-label="Clear field"
          >
            <XCircleIcon className="w-4 h-4" />
          </button>
        )}

        {isPassword && !disabled && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 cursor-pointer"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? (
              <EyeSlashIcon className="w-4 h-4" />
            ) : (
              <EyeIcon className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {error ? (
        <p className="text-xs text-rose-500 font-medium">{error}</p>
      ) : helperText ? (
        <p className="text-xs text-slate-400 dark:text-slate-500">{helperText}</p>
      ) : null}
    </div>
  );
};
