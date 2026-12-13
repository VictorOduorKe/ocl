import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import CountyLiaisonSidebar from '../components/county/CountyLiaisonSidebar';
import CountyLiaisonHeader from '../components/county/CountyLiaisonHeader';

export default function CountyLiaisonLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-stone-50 flex">
      {/* County Liaison Sidebar */}
      <CountyLiaisonSidebar
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      {/* Main content body offset by sidebar */}
      <div className="lg:pl-64 flex-1 flex flex-col min-w-0 min-h-screen">
        <CountyLiaisonHeader
          onMobileToggle={() => setMobileOpen((prev) => !prev)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 xl:p-10 overflow-y-auto w-full max-w-screen-2xl mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
