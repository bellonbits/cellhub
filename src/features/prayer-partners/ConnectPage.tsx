import React from 'react';
import { useNavigate } from 'react-router-dom';
import { UserGroupIcon, SparklesIcon, CheckIcon, MapPinIcon } from '@heroicons/react/24/outline';
import { useStore } from '../../store/useStore';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';

export const ConnectPage: React.FC = () => {
  const navigate = useNavigate();
  const { prayerPartners, sendConnectionRequest, isLoggedIn, openAuthModal } = useStore();

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 text-[#1d9bf0] font-bold text-xs uppercase tracking-wider mb-1">
          <SparklesIcon className="w-4 h-4" />
          <span>CellHub Connect</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">Prayer & Accountability Partners</h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Connect with faithful brothers and sisters for weekly prayer accountability and quiet time encouragement.
        </p>
      </div>

      {/* Partners Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        {prayerPartners.map((partner) => (
          <Card key={partner.id} className="p-5 sm:p-6 flex flex-col justify-between space-y-4 hover:shadow-lg transition-all rounded-3xl">
            <div className="space-y-3">
              {/* Profile Top Row */}
              <div
                onClick={() => navigate(`/profile/${partner.handle.replace(/^@/, '')}`)}
                className="flex items-center gap-3.5 cursor-pointer group"
              >
                <Avatar src={partner.avatar} name={partner.name} size="lg" className="group-hover:ring-2 group-hover:ring-[#1d9bf0] transition" />
                <div className="min-w-0 flex-1">
                  <h3 className="font-extrabold text-base text-slate-900 dark:text-white truncate group-hover:underline">{partner.name}</h3>
                  <div className="text-xs text-slate-500 truncate">{partner.handle}</div>
                </div>
              </div>

              {/* Goal Badge on its own line so it NEVER overlaps */}
              <div
                onClick={() => navigate(`/prayer-partners/${partner.id}`)}
                className="pt-1 cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#1d9bf0]/10 text-[#1d9bf0] border border-[#1d9bf0]/20 hover:bg-[#1d9bf0]/20 transition">
                  <SparklesIcon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{partner.growthFocus}</span>
                </span>
              </div>

              {/* Bio */}
              <p
                onClick={() => navigate(`/prayer-partners/${partner.id}`)}
                className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed cursor-pointer"
              >
                {partner.bio}
              </p>

              {/* Location & Mutual Cells */}
              <div className="flex items-center gap-3 text-xs text-slate-400 pt-1">
                <div className="flex items-center gap-1">
                  <MapPinIcon className="w-3.5 h-3.5" />
                  <span>{partner.location}</span>
                </div>
                <span>·</span>
                <div>{partner.mutualCells} mutual cells</div>
              </div>
            </div>

            {/* Pill Button */}
            <Button
              size="md"
              variant={partner.connectionStatus === 'pending' ? 'outline' : 'primary'}
              disabled={partner.connectionStatus === 'pending'}
              onClick={() => {
                if (!isLoggedIn) {
                  openAuthModal('You have to be logged in to connect with prayer partners.');
                  return;
                }
                sendConnectionRequest(partner.id);
              }}
              className="w-full rounded-full py-2.5 font-bold shadow-xs hover:shadow-sm"
            >
              {partner.connectionStatus === 'pending' ? (
                <>
                  <CheckIcon className="w-4 h-4 mr-1.5 text-emerald-500" />
                  <span>Request Sent</span>
                </>
              ) : (
                <span>Connect for Prayer</span>
              )}
            </Button>
          </Card>
        ))}

        {prayerPartners.length === 0 && (
          <div className="col-span-full py-16 px-4 text-center">
            <SparklesIcon className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
            <h4 className="font-bold text-base text-slate-800 dark:text-slate-200 mb-1">
              No prayer partner profiles active
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Check back soon as more brothers and sisters join the prayer accountability fellowship.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
