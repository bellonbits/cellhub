import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeftIcon,
  CalendarDaysIcon,
  MapPinIcon,
  UserGroupIcon,
  CheckIcon,
  ShareIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import { useStore } from '../../store/useStore';
import { Avatar } from '../../components/ui/Avatar';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { IMAGES } from '../../data/mockData';

export const EventDetailPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const { events, toggleRsvpEvent } = useStore();
  const [copied, setCopied] = useState(false);

  const event = events.find((e) => e.id === eventId) || events[0];

  const handleProfileClick = (handle: string) => {
    navigate(`/profile/${handle.replace(/^@/, '')}`);
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const mockAttendees = [
    { name: 'Peter Gatitu', handle: '@gatitudev', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80' },
    { name: 'Grace Wanjiku', handle: '@gracew', avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=400&q=80' },
    { name: 'Brian Otieno', handle: '@brian_o', avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80' },
    { name: 'Jordan Kimani', handle: '@jordan_k', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80' },
    { name: 'Joy Njeri', handle: '@joy_n', avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=400&q=80' }
  ];

  return (
    <div className="min-h-screen">
      {/* Top Header */}
      <div className="sticky top-0 z-20 bg-white/90 dark:bg-black/90 backdrop-blur-md px-4 py-3 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/events')}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            aria-label="Go back"
          >
            <ArrowLeftIcon className="w-5 h-5 text-slate-700 dark:text-slate-300" />
          </button>
          <div>
            <h1 className="font-extrabold text-base leading-tight text-slate-900 dark:text-white truncate max-w-[200px] sm:max-w-md">
              {event.title}
            </h1>
            <div className="text-xs text-slate-500 font-medium">{event.type}</div>
          </div>
        </div>

        <button
          onClick={handleShare}
          className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 cursor-pointer"
          aria-label="Share event"
        >
          <ShareIcon className="w-5 h-5" />
        </button>
      </div>

      {copied && (
        <div className="bg-emerald-500 text-white text-xs font-semibold py-2 px-4 text-center">
          Event link copied to clipboard!
        </div>
      )}

      {/* Banner Cover */}
      <div className="h-52 sm:h-64 w-full bg-slate-200 dark:bg-slate-800 relative overflow-hidden">
        <img
          src={event.cover || IMAGES.worship}
          alt={event.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <div className="absolute top-4 right-4">
          <Badge variant="success" className="bg-black/70 text-emerald-400 backdrop-blur-md border-transparent px-3 py-1 font-bold text-xs">
            {event.type}
          </Badge>
        </div>
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <h2 className="text-2xl sm:text-3xl font-black">{event.title}</h2>
          <div className="flex items-center gap-2 mt-1 text-xs text-slate-200 font-medium">
            <span>{event.date}</span>
            <span>·</span>
            <span>{event.location}</span>
          </div>
        </div>
      </div>

      {/* Main Info Strip */}
      <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
            <CalendarDaysIcon className="w-4 h-4 text-emerald-500" />
            <span>{event.date}</span>
          </div>
          <div className="flex items-center gap-2">
            <ClockIcon className="w-4 h-4 text-slate-400" />
            <span>{event.time}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPinIcon className="w-4 h-4 text-slate-400" />
            <span>{event.location}</span>
          </div>
        </div>

        <Button
          size="md"
          variant={event.isRsvp ? 'outline' : 'primary'}
          onClick={() => toggleRsvpEvent(event.id)}
          className={`shrink-0 rounded-full px-6 py-2.5 font-bold transition ${
            event.isRsvp
              ? 'border-emerald-500 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/20'
              : 'bg-[#101B36] text-white dark:bg-white dark:text-black'
          }`}
        >
          {event.isRsvp ? (
            <>
              <CheckIcon className="w-4 h-4 mr-1.5 text-emerald-500" />
              <span>Attending ({event.attendees})</span>
            </>
          ) : (
            <span>RSVP for Event ({event.attendees})</span>
          )}
        </Button>
      </div>

      {/* Description & Agenda */}
      <div className="p-4 sm:p-6 space-y-6">
        <div>
          <h3 className="font-extrabold text-base text-slate-900 dark:text-white mb-2">About this Gathering</h3>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {event.description}
          </p>
        </div>

        {/* Gathering Agenda */}
        <Card className="p-5 space-y-3 bg-slate-50 dark:bg-slate-900/40">
          <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">Event Schedule & Flow</h4>
          <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex items-start gap-3">
              <span className="font-bold text-[#1d9bf0] shrink-0">Opening:</span>
              <span>Doors open, warm welcome, acoustic prelude, and fellowship seating.</span>
            </div>
            <div className="flex items-start gap-3">
              <span className="font-bold text-[#1d9bf0] shrink-0">Main Session:</span>
              <span>Joint youth worship, key message on Christian resilience, and community testimony.</span>
            </div>
            <div className="flex items-start gap-3">
              <span className="font-bold text-[#1d9bf0] shrink-0">Intercession:</span>
              <span>Circles of prayer across small groups for campus outreach and personal needs.</span>
            </div>
            <div className="flex items-start gap-3">
              <span className="font-bold text-[#1d9bf0] shrink-0">Fellowship:</span>
              <span>Light refreshments and networking with believers from different fellowship cells.</span>
            </div>
          </div>
        </Card>

        {/* Attendees List */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <UserGroupIcon className="w-5 h-5 text-emerald-500" />
              <span>Believers Attending ({event.attendees})</span>
            </h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {mockAttendees.map((att) => (
              <div
                key={att.handle}
                onClick={() => handleProfileClick(att.handle)}
                className="flex items-center gap-3 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition cursor-pointer"
              >
                <Avatar src={att.avatar} name={att.name} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-sm text-slate-900 dark:text-white truncate hover:underline">
                    {att.name}
                  </div>
                  <div className="text-xs text-slate-400 truncate">{att.handle}</div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600">
                  Confirmed
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
