import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Shield,
  Layers,
  Sparkles,
  Users,
  CheckCircle2,
  Lock,
  ChevronDown
} from 'lucide-react';
import { thematicAreaApi } from '../services/api';
import { ThematicArea } from '../types';
import OrganisationalTree from './OrganisationalTree';

interface HeroSectionProps {
  onOpenUpcoming?: (details: any) => void;
}

export default function HeroSection({ onOpenUpcoming }: HeroSectionProps) {
  const [thematicAreas, setThematicAreas] = useState<ThematicArea[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    thematicAreaApi
      .getThematicAreas()
      .then((res) => {
        if (isMounted) {
          const areas = res?.data || res || [];
          if (Array.isArray(areas)) {
            setThematicAreas(areas);
          }
        }
      })
      .catch((err) => {
        console.error('Failed to load thematic areas for tree hero:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const scrollToWork = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById('thematic-areas');
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="hero"
      className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-slate-50/80 border-b border-slate-200/80 pt-4 pb-12 sm:pt-6 sm:pb-16 lg:pt-8 lg:pb-20"
    >
      {/* Subtle Background Circuit Grid & Ambience */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.035] bg-[radial-gradient(#0B2545_1px,transparent_1px)] [background-size:24px_24px]" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-gold-400/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 left-0 w-80 h-80 bg-sky-400/5 rounded-full blur-3xl pointer-events-none" />

      <div className="page-container relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-8 xl:gap-12 items-center">
          {/* ======================================================== */}
          {/* LEFT / CONTENT AREA (6 Cols on Laptop, 5 Cols on XL+) */}
          {/* ======================================================== */}
          <div className="lg:col-span-6 xl:col-span-5 space-y-3.5 sm:space-y-4 lg:space-y-4.5 text-left">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold-50 border border-gold-300 text-gold-900 text-xs font-bold tracking-wide uppercase shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-gold-500 animate-pulse" />
              <span>Sovereign Digital Public Infrastructure</span>
            </div>

            {/* Organisational Headline */}
            <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-[44px] font-black text-navy-950 tracking-tight leading-[1.14]">
              Sovereign Civic Intelligence.{' '}
              <span className="text-gold-600 block mt-1">Rooted in Public Trust.</span>
            </h1>

            {/* Mission Statement */}
            <p className="text-xs sm:text-sm lg:text-base text-slate-600 font-normal leading-relaxed max-w-xl">
              Open Civic AI Lab bridges <strong>Technology & Society</strong>,{' '}
              <strong>Good Governance</strong>, and <strong>Culture & Heritage</strong>—empowering
              Kenyan citizens with AI-assisted incident verification, public resource accountability,
              and constitutional participation under Articles 35 & 119.
            </p>

            {/* Trust Points / Highlights (Compact 2-col grid for all viewports) */}
            <div className="grid grid-cols-2 gap-2 sm:gap-2.5 text-[11px] sm:text-xs text-slate-700 pt-0.5">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" />
                <span className="font-medium truncate sm:whitespace-normal">17 Article 4 Areas</span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" />
                <span className="font-medium truncate sm:whitespace-normal">Articles 35 & 119</span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" />
                <span className="font-medium truncate sm:whitespace-normal">SHA-256 Civic Ledger</span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600 shrink-0" />
                <span className="font-medium truncate sm:whitespace-normal">Citizen Oversight</span>
              </div>
            </div>

            {/* Primary & Secondary Action CTAs */}
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1 sm:pt-1.5">
              <a
                href="#thematic-areas"
                onClick={scrollToWork}
                className="inline-flex items-center gap-2 px-4 py-2.5 sm:px-5 sm:py-3 xl:px-6 xl:py-3.5 bg-navy-900 hover:bg-navy-950 text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-md hover:shadow-lg border-b-2 border-gold-500 group whitespace-nowrap"
              >
                <span>Explore Our Work</span>
                <ChevronDown className="w-4 h-4 text-gold-400 group-hover:translate-y-0.5 transition-transform" />
              </a>

              <Link
                to="/reports/new"
                className="inline-flex items-center gap-2 px-4 py-2.5 sm:px-5 sm:py-3 xl:px-6 xl:py-3.5 bg-white hover:bg-slate-50 text-navy-900 font-bold text-xs sm:text-sm rounded-xl transition-all border border-slate-300 shadow-xs hover:border-slate-400 whitespace-nowrap"
              >
                <span>Get Involved</span>
                <ArrowRight className="w-4 h-4 text-navy-700" />
              </Link>
            </div>

            {/* Subtext Guide for Interactive Tree */}
            <div className="pt-1 flex items-center gap-2 text-xs text-slate-400">
              <Sparkles className="w-3.5 h-3.5 text-gold-500 shrink-0" />
              <span>Click on any branch node on the tree to inspect that thematic area.</span>
            </div>
          </div>

          {/* ======================================================== */}
          {/* RIGHT / MAIN TREE ILLUSTRATION (6 Cols on Laptop, 7 Cols on XL+) */}
          {/* ======================================================== */}
          <div className="lg:col-span-6 xl:col-span-7 w-full flex items-center justify-center">
            <OrganisationalTree thematicAreas={thematicAreas} loading={loading} />
          </div>
        </div>
      </div>
    </section>
  );
}
