import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import HeroSection from '../components/HeroSection';
import ThematicAreasSection from '../components/ThematicAreasSection';
import FeaturesSection from '../components/FeaturesSection';
import HowItWorksSection from '../components/HowItWorksSection';
import ResponsibleTechSection from '../components/ResponsibleTechSection';
import ImpactSection from '../components/ImpactSection';
import OclSection from '../components/OclSection';
import CtaSection from '../components/CtaSection';
import Footer from '../components/Footer';
import UpcomingModal from '../components/UpcomingModal';

export default function LandingPage() {
  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    title: '',
    milestone: '',
    description: ''
  });

  function handleOpenUpcoming(details: any) {
    setModalConfig({
      isOpen: true,
      title: details.title,
      milestone: details.milestone,
      description: details.description
    });
  }

  function handleCloseUpcoming() {
    setModalConfig((prev) => ({ ...prev, isOpen: false }));
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 selection:bg-navy-900 selection:text-white">
      <main className="flex-1">
        <HeroSection onOpenUpcoming={handleOpenUpcoming} />
        <ThematicAreasSection />
        <FeaturesSection onOpenUpcoming={handleOpenUpcoming} />
        <HowItWorksSection />
        <ThematicAreasSection />
        <ResponsibleTechSection />
        <ImpactSection />
        <OclSection />
        <CtaSection onOpenUpcoming={handleOpenUpcoming} />
      </main>
      <UpcomingModal
        isOpen={modalConfig.isOpen}
        onClose={handleCloseUpcoming}
        title={modalConfig.title}
        milestone={modalConfig.milestone}
        description={modalConfig.description}
      />
    </div>
  );
}
