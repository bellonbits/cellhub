import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sidebar } from '../navigation/Sidebar';
import { RightSidebar } from '../navigation/RightSidebar';
import { MobileHeader } from '../navigation/MobileHeader';
import { MobileNav } from '../navigation/MobileNav';
import { MobileDrawer } from '../navigation/MobileDrawer';
import { AuthPromptModal } from '../auth/AuthPromptModal';
import { useStore } from '../../store/useStore';
import { Button } from '../ui/Button';

export const AppLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoggedIn, guestMode, logout } = useStore();

  React.useEffect(() => {
    const handleSessionExpired = () => {
      logout();
    };
    window.addEventListener('cellhub:session-expired', handleSessionExpired);
    return () => {
      window.removeEventListener('cellhub:session-expired', handleSessionExpired);
    };
  }, [logout]);

  const isMessagesPage = location.pathname.startsWith('/messages');
  const isSettingsPage = location.pathname.startsWith('/settings');

  return (
    <div className="min-h-screen bg-white dark:bg-black text-slate-900 dark:text-slate-100 flex justify-center">
      <div className="w-full max-w-[1440px] flex justify-center px-0 sm:px-2 md:px-4 xl:px-8">
        {/* Left Navigation Sidebar */}
        <Sidebar />

        {/* Center Main Content Area with Framer Motion Page Transitions */}
        <main
          className={`flex-1 min-w-0 border-r border-slate-200 dark:border-slate-800 min-h-screen transition-all duration-150 ${
            isMessagesPage || isSettingsPage ? 'max-w-[1060px] pb-0' : 'max-w-[720px] pb-20 sm:pb-6'
          }`}
        >
          <MobileHeader />
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Right Sidebar (Hidden on Messages and Settings to prevent squishing) */}
        {!isMessagesPage && !isSettingsPage && <RightSidebar />}
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileNav />

      {/* Mobile Navigation Drawer with All Menu Items */}
      <MobileDrawer />

      {/* Global Auth Prompt Modal */}
      <AuthPromptModal />
    </div>
  );
};
