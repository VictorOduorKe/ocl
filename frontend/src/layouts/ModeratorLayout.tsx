import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import ModeratorSidebar from '../components/moderator/ModeratorSidebar';
import ModeratorHeader from '../components/moderator/ModeratorHeader';

export default function ModeratorLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-stone-50 flex">
      {/* Moderator Sidebar */}
      <ModeratorSidebar
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      {/* Main content body offset by sidebar */}
      <div className="lg:pl-64 flex-1 flex flex-col min-w-0 min-h-screen">
        <ModeratorHeader
          onMobileToggle={() => setMobileOpen((prev) => !prev)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 xl:p-10 overflow-y-auto w-full max-w-screen-2xl mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
