import React from 'react';
import { Outlet } from 'react-router-dom';
import { DashboardSidebar } from '@/components/DashboardSidebar';

/**
 * Shared shell for the authenticated app pages: sidebar navigation on the
 * left, page content on the right.
 */
export const DashboardLayout: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-[248px_1fr] gap-6 lg:gap-8 items-start">
        <DashboardSidebar />
        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
};
