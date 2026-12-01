import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BellIcon,
  CalendarDaysIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  InboxStackIcon,
  XMarkIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';
import { useStore } from '../../store/useStore';

export interface NotificationPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationPopup: React.FC<NotificationPopupProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { notifications, markAllNotificationsAsRead, isLoggedIn } = useStore();

  const sampleTimelineItems = [
    {
      id: 'n_item_1',
      type: 'message',
      icon: BellIcon,
      iconColor: 'text-amber-500 border-amber-400/80 bg-amber-50 dark:bg-amber-950/40',
      title: 'New message from Jane',
      description: 'Hey, just wanted to follow up on our meeting yesterday.',
      time: '2 hours ago',
      path: '/messages'
    },
    {
      id: 'n_item_2',
      type: 'event',
      icon: CalendarDaysIcon,
      iconColor: 'text-[#1d9bf0] border-[#1d9bf0]/80 bg-sky-50 dark:bg-sky-950/40',
      title: 'Upcoming event',
      description: 'Team meeting scheduled for Friday at 2pm.',
      time: '1 day ago',
      path: '/events'
    },
    {
      id: 'n_item_3',
      type: 'task',
      icon: CheckCircleIcon,
      iconColor: 'text-emerald-500 border-emerald-400/80 bg-emerald-50 dark:bg-emerald-950/40',
      title: 'Task completed',
      description: 'You completed the "Update website content" task.',
      time: '3 days ago',
      path: '/growth'
    },
    {
      id: 'n_item_4',
      type: 'alert',
      icon: ExclamationTriangleIcon,
      iconColor: 'text-amber-600 border-amber-500/80 bg-amber-50 dark:bg-amber-950/40',
      title: 'Account update',
      description: 'Your cell fellowship profile has been verified for youth outreach.',
      time: '1 week ago',
      path: '/settings'
    }
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Universal Click-Outside Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/20 dark:bg-black/40 backdrop-blur-2xs cursor-default"
          />

          {/* Pop-up Card - Centered on Mobile, Cleanly Anchored Next to Sidebar on Desktop */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="fixed top-16 left-4 right-4 sm:top-14 sm:left-24 sm:right-auto xl:left-[290px] w-auto sm:w-[410px] z-50 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-3xl shadow-[0_25px_60px_rgba(0,0,0,0.18)] dark:shadow-[0_25px_60px_rgba(0,0,0,0.55)] p-6 select-none overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-start justify-between pb-3.5">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white tracking-tight">
                  Notifications
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isLoggedIn ? `${notifications.length} updates` : 'Sign in to see your updates'}
                </p>
              </div>

              <div className="flex items-center gap-1">
                {isLoggedIn && (
                  <button
                    onClick={() => markAllNotificationsAsRead()}
                    className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition cursor-pointer"
                    title="Mark all as read"
                  >
                    <InboxStackIcon className="w-5 h-5" />
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition cursor-pointer"
                  title="Close"
                >
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Scalloped / Waved Separator Divider Matching Design Reference */}
            <div className="relative w-full h-3 mb-4 overflow-hidden opacity-70">
              <svg className="w-full h-full text-slate-200 dark:text-slate-700" preserveAspectRatio="none" viewBox="0 0 100 10">
                <path
                  d="M0,5 Q5,0 10,5 T20,5 T30,5 T40,5 T50,5 T60,5 T70,5 T80,5 T90,5 T100,5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeDasharray="2 3"
                />
              </svg>
            </div>

            {/* Body */}
            {!isLoggedIn ? (
              <div className="py-8 text-center">
                <p className="text-xs text-slate-500 mb-3">Sign in or create an account to view fellowship activity.</p>
                <button
                  onClick={() => {
                    onClose();
                    navigate('/login');
                  }}
                  className="px-5 py-2 rounded-full bg-[#101B36] hover:bg-[#1A2B56] text-white text-xs font-bold shadow-md transition cursor-pointer"
                >
                  Log in / Register
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                No new notifications right now.
              </div>
            ) : (
              <div className="relative space-y-4">
                <div className="absolute left-[17px] top-4 bottom-4 w-[1.5px] bg-slate-200 dark:bg-slate-800" />
                {notifications.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      onClose();
                      navigate('/notifications');
                    }}
                    className="relative flex items-start gap-3.5 group cursor-pointer p-1.5 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition"
                  >
                    <div className="relative z-10 w-9 h-9 rounded-full border border-sky-400/80 bg-sky-50 dark:bg-sky-950/40 text-[#1d9bf0] flex items-center justify-center shrink-0 shadow-xs">
                      <BellIcon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0 pr-1">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-bold text-xs sm:text-sm text-slate-800 dark:text-slate-200 group-hover:text-[#1d9bf0] transition truncate">
                          {item.actorName}
                        </h4>
                        <span className="text-[11px] text-slate-400 shrink-0 whitespace-nowrap">
                          {item.time}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Bottom Footer View All */}
            <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-400 font-medium">CellHub Activity Stream</span>
              <button
                onClick={() => {
                  onClose();
                  navigate('/notifications');
                }}
                className="font-bold text-[#1d9bf0] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>View all activity</span>
                <ArrowRightIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
