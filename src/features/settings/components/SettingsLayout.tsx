import React from 'react';
import { Outlet, useLocation, Navigate } from 'react-router-dom';
import { SettingsSidebar } from './SettingsSidebar';
import { SettingsMobileNavigation } from './SettingsMobileNavigation';

export const SettingsLayout: React.FC = () => {
  const location = useLocation();
  const isRootSettings = location.pathname === '/settings' || location.pathname === '/settings/';

  return (
    <div className="min-h-screen bg-white dark:bg-black text-slate-900 dark:text-slate-100">
      {/* ============================================================== */}
      {/* DESKTOP LAYOUT (lg & above): Strict 2-Column X/Twitter Pattern */}
      {/* ============================================================== */}
      <div className="hidden lg:grid lg:grid-cols-[360px_1fr] min-h-screen">
        {/* Left Column: Categories Navigation Sidebar */}
        <div className="h-screen sticky top-0 overflow-y-auto">
          <SettingsSidebar />
        </div>

        {/* Right Column: Selected Category Content */}
        <div className="min-h-screen border-r border-slate-200 dark:border-slate-800 flex flex-col">
          {isRootSettings ? (
            <Navigate to="/settings/account" replace />
          ) : (
            <Outlet />
          )}
        </div>
      </div>

      {/* ============================================================== */}
      {/* MOBILE / TABLET LAYOUT (< lg): Clean Full-Screen Drill-Down   */}
      {/* ============================================================== */}
      <div className="lg:hidden min-h-screen">
        {isRootSettings ? (
          <SettingsMobileNavigation />
        ) : (
          <Outlet />
        )}
      </div>
    </div>
  );
};
