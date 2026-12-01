import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeftIcon,
  SparklesIcon,
  MapPinIcon,
  CheckIcon,
  ChatBubbleLeftRightIcon,
  UserPlusIcon,
  UserGroupIcon,
  CalendarDaysIcon
} from '@heroicons/react/24/outline';
import { useStore } from '../../store/useStore';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

export const PrayerPartnerDetailPage: React.FC = () => {
  const { partnerId } = useParams<{ partnerId: string }>();
  const navigate = useNavigate();
  const { prayerPartners, sendConnectionRequest, setActiveChatId } = useStore();

  const partner = prayerPartners.find((p) => p.id === partnerId) || prayerPartners[0];

  const handleStartChat = () => {
    setActiveChatId('ch_jordan');
    navigate('/messages');
  };

  const handleProfileClick = () => {
    navigate(`/profile/${partner.handle.replace(/^@/, '')}`);
  };

  return (
    <div className="min-h-screen">
      {/* Top Header */}
      <div className="sticky top-0 z-20 bg-white/90 dark:bg-black/90 backdrop-blur-md px-4 py-3 flex items-center gap-3 border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => navigate('/connect')}
          className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          aria-label="Go back"
        >
          <ArrowLeftIcon className="w-5 h-5 text-slate-700 dark:text-slate-300" />
        </button>
        <div>
          <h1 className="font-extrabold text-base leading-tight text-slate-900 dark:text-white">
            Prayer & Accountability Partner
          </h1>
          <div className="text-xs text-slate-500 font-medium">{partner.name}</div>
        </div>
      </div>

      {/* Main Profile Info */}
      <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={handleProfileClick}
              className="cursor-pointer focus:outline-none rounded-full"
            >
              <Avatar src={partner.avatar} name={partner.name} size="xl" className="w-20 h-20 hover:ring-2 hover:ring-[#1d9bf0] transition" />
            </button>
            <div>
              <div
                onClick={handleProfileClick}
                className="font-black text-xl text-slate-900 dark:text-white cursor-pointer hover:underline"
              >
                {partner.name}
              </div>
              <div
                onClick={handleProfileClick}
                className="text-xs text-slate-500 cursor-pointer hover:underline"
              >
                {partner.handle}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                <MapPinIcon className="w-3.5 h-3.5" />
                <span>{partner.location}</span>
                <span>·</span>
                <span>{partner.mutualCells} mutual fellowship cells</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              size="md"
              variant={partner.connectionStatus === 'pending' ? 'outline' : 'primary'}
              disabled={partner.connectionStatus === 'pending'}
              onClick={() => sendConnectionRequest(partner.id)}
              className="rounded-full px-5 py-2 font-bold"
            >
              {partner.connectionStatus === 'pending' ? (
                <>
                  <CheckIcon className="w-4 h-4 mr-1 text-emerald-500" />
                  <span>Request Sent</span>
                </>
              ) : (
                <span>Connect for Prayer</span>
              )}
            </Button>
            <Button
              size="md"
              variant="outline"
              onClick={handleStartChat}
              className="rounded-full px-4 py-2 font-bold flex items-center gap-1.5"
            >
              <ChatBubbleLeftRightIcon className="w-4 h-4" />
              <span>Message</span>
            </Button>
          </div>
        </div>

        {/* Growth Focus Highlight */}
        <div className="p-4 rounded-2xl bg-[#1d9bf0]/10 border border-[#1d9bf0]/20 flex items-center gap-3">
          <div className="p-2.5 rounded-full bg-[#1d9bf0] text-white">
            <SparklesIcon className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-[#1d9bf0] uppercase tracking-wider">Accountability & Growth Focus</div>
            <div className="text-sm font-extrabold text-slate-900 dark:text-white">{partner.growthFocus}</div>
          </div>
        </div>

        {/* Bio */}
        <div>
          <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500 mb-1">About</h4>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {partner.bio}
          </p>
        </div>

        {/* Prayer Availability & Rhythm */}
        <Card className="p-4 bg-slate-50 dark:bg-slate-900/40 space-y-2">
          <h4 className="font-bold text-sm text-slate-900 dark:text-white">Partner Rhythm & Commitment</h4>
          <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1.5 list-disc list-inside leading-relaxed">
            <li>Weekly 15-minute check-in call or chat for quiet time accountability.</li>
            <li>Confidential exchange of personal prayer requests.</li>
            <li>Scripture encouragement via CellHub direct messaging.</li>
          </ul>
        </Card>
      </div>
    </div>
  );
};
