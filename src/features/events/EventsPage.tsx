import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDaysIcon, MapPinIcon, CheckIcon, UserGroupIcon } from '@heroicons/react/24/outline';
import { useStore } from '../../store/useStore';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';

export const EventsPage: React.FC = () => {
  const navigate = useNavigate();
  const { events, toggleRsvpEvent } = useStore();

  return (
    <div className="p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2 text-emerald-500 font-bold text-xs uppercase tracking-wider mb-1">
          <CalendarDaysIcon className="w-4 h-4" />
          <span>Christian Youth Events</span>
        </div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white">Upcoming Gatherings & Outreach</h2>
        <p className="text-xs text-slate-500 mt-1">
          Join youth worship nights, community food drives, and regional Christian leadership summits.
        </p>
      </div>

      {/* Events List */}
      <div className="space-y-4">
        {events.map((evt) => (
          <Card key={evt.id} className="p-5 space-y-3 hover:shadow-md transition">
            <div className="flex items-start justify-between gap-2">
              <div
                onClick={() => navigate(`/events/${evt.id}`)}
                className="cursor-pointer group flex-1"
              >
                <Badge variant="success" className="mb-2">{evt.type}</Badge>
                <h3 className="text-lg font-black text-slate-900 dark:text-white group-hover:text-emerald-500 transition">{evt.title}</h3>
              </div>

              <Button
                size="sm"
                variant={evt.isRsvp ? 'outline' : 'primary'}
                onClick={() => toggleRsvpEvent(evt.id)}
                className={`rounded-full px-4 font-bold shrink-0 ${evt.isRsvp ? 'border-emerald-500 text-emerald-600' : ''}`}
              >
                {evt.isRsvp ? (
                  <>
                    <CheckIcon className="w-4 h-4 mr-1 text-emerald-500" />
                    <span>Attending</span>
                  </>
                ) : (
                  <span>RSVP</span>
                )}
              </Button>
            </div>

            <p
              onClick={() => navigate(`/events/${evt.id}`)}
              className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed cursor-pointer"
            >
              {evt.description}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
                <CalendarDaysIcon className="w-4 h-4 text-slate-400" />
                <span>{evt.date}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPinIcon className="w-4 h-4 text-slate-400" />
                <span>{evt.location}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <UserGroupIcon className="w-4 h-4 text-slate-400" />
                <span>{evt.attendees} going</span>
              </div>
            </div>
          </Card>
        ))}

        {events.length === 0 && (
          <div className="py-16 px-4 text-center">
            <CalendarDaysIcon className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
            <h4 className="font-bold text-base text-slate-800 dark:text-slate-200 mb-1">
              No upcoming fellowship gatherings
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Stay tuned for upcoming cell group rallies, prayer vigils, and youth conferences.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
