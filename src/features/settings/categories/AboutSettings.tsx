import React from 'react';
import { useNavigate } from 'react-router-dom';
import { SettingsCategoryHeader } from '../components/SettingsCategoryHeader';
import { SettingsGroup } from '../components/SettingsGroup';
import { SettingsRow } from '../components/SettingsRow';
import {
  InformationCircleIcon,
  DocumentTextIcon,
  ShieldCheckIcon,
  HeartIcon,
  CodeBracketIcon
} from '@heroicons/react/24/outline';

export const AboutSettings: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="flex-1 pb-16">
      <SettingsCategoryHeader
        title="About CELLHUB"
        description="Terms of service, privacy policy, version information, and mission."
        showBackButton
      />

      <div className="space-y-6">
        {/* Mission Card */}
        <div className="mx-4 sm:mx-6 p-6 rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-[#101B36] dark:bg-white text-white dark:text-black mx-auto flex items-center justify-center font-black text-2xl shadow-md">
            ✝
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white">
              CELLHUB Fellowship
            </h2>
            <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto leading-relaxed">
              Faith First · People Always · Community Everywhere. Dedicated to empowering youth cell groups, discipleship, and prayer intercession worldwide.
            </p>
          </div>
          <div className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-[#1d9bf0]/10 text-[#1d9bf0]">
            Version 2.4.0 · Production Release 2026
          </div>
        </div>

        {/* Legal Policies */}
        <SettingsGroup title="Legal & Fellowship Standards" description="Binding terms and Christ-centered community rules">
          <SettingsRow
            title="Terms of Service"
            description="Our service agreement and conditions for fellowship usage"
            icon={DocumentTextIcon}
            onClick={() => navigate('/guidelines')}
            showChevron
          />
          <SettingsRow
            title="Privacy Policy"
            description="How personal information, prayers, and media are safely stored"
            icon={ShieldCheckIcon}
            onClick={() => navigate('/privacy')}
            showChevron
          />
          <SettingsRow
            title="Community Standards & Guidelines"
            description="Respect, fellowship integrity, and moderation policies"
            icon={HeartIcon}
            onClick={() => navigate('/guidelines')}
            showChevron
          />
        </SettingsGroup>

        {/* Acknowledgements & Technology */}
        <SettingsGroup title="Architecture & Open Source" description="Technology powering CELLHUB platform">
          <SettingsRow
            title="Open-Source Acknowledgements"
            description="Built with React, TypeScript, Tailwind CSS, Vite, NestJS, and Fastify"
            icon={CodeBracketIcon}
          />
          <div className="p-4 sm:p-5 text-xs text-slate-400 dark:text-slate-500 leading-relaxed">
            © 2026 CELLHUB Christian Fellowship Platform. "For where two or three are gathered together in my name, there am I in the midst of them." — Matthew 18:20
          </div>
        </SettingsGroup>
      </div>
    </div>
  );
};
