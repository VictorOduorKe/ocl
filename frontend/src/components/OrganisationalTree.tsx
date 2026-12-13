import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Cpu, ShieldCheck, Landmark, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { ThematicArea } from '../types';

interface OrganisationalTreeProps {
  thematicAreas: ThematicArea[];
  loading?: boolean;
}

export default function OrganisationalTree({ thematicAreas, loading = false }: OrganisationalTreeProps) {
  const navigate = useNavigate();
  const [hoveredBranch, setHoveredBranch] = useState<string | null>(null);

  // Match the three thematic areas dynamically from database
  const techArea = thematicAreas.find(
    (a) => a.slug === 'technology-and-society' || a.id === 1
  );
  const govArea = thematicAreas.find(
    (a) => a.slug === 'good-governance-and-leadership' || a.id === 2
  );
  const cultArea = thematicAreas.find(
    (a) => a.slug === 'culture-and-heritage' || a.id === 3
  );

  const techCount = techArea?.focus_areas_count ?? techArea?.focus_areas?.length ?? 6;
  const govCount = govArea?.focus_areas_count ?? govArea?.focus_areas?.length ?? 6;
  const cultCount = cultArea?.focus_areas_count ?? cultArea?.focus_areas?.length ?? 5;

  const isTechActive = hoveredBranch === 'tech' || (!hoveredBranch && false);
  const isGovActive = hoveredBranch === 'gov' || (!hoveredBranch && false);
  const isCultActive = hoveredBranch === 'cult' || (!hoveredBranch && false);
  const anyHovered = Boolean(hoveredBranch);

  return (
    <div className="relative w-full max-w-5xl mx-auto flex flex-col items-center select-none">
      <style>{`
        @keyframes drawTreePath {
          0% { stroke-dashoffset: 1000; opacity: 0.2; }
          100% { stroke-dashoffset: 0; opacity: 1; }
        }
        @keyframes treeFadeIn {
          0% { opacity: 0; transform: translateY(12px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes treeNodePulse {
          0%, 100% { transform: scale(1); filter: drop-shadow(0 0 6px rgba(212, 155, 36, 0.3)); }
          50% { transform: scale(1.03); filter: drop-shadow(0 0 14px rgba(212, 155, 36, 0.6)); }
        }
        @keyframes circuitPulse {
          0% { stroke-dashoffset: 40; }
          100% { stroke-dashoffset: 0; }
        }

        .anim-roots {
          stroke-dasharray: 1000;
          animation: drawTreePath 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .anim-trunk {
          stroke-dasharray: 1000;
          animation: drawTreePath 1.4s cubic-bezier(0.16, 1, 0.3, 1) 0.3s forwards;
        }
        .anim-branches {
          stroke-dasharray: 1000;
          animation: drawTreePath 1.4s cubic-bezier(0.16, 1, 0.3, 1) 0.6s forwards;
        }
        .anim-nodes {
          animation: treeFadeIn 0.8s ease-out 1.1s both;
        }
        .anim-leaves {
          animation: treeFadeIn 0.8s ease-out 1.4s both;
        }
        .data-circuit {
          stroke-dasharray: 6 12;
          animation: circuitPulse 3s linear infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .anim-roots, .anim-trunk, .anim-branches, .anim-nodes, .anim-leaves, .data-circuit {
            animation: none !important;
            stroke-dashoffset: 0 !important;
            opacity: 1 !important;
          }
        }
      `}</style>

      {/* SVG Technology-Inspired Tree Canvas */}
      <div className="relative w-full aspect-[860/660] max-h-[480px] lg:max-h-[520px]">
        <svg
          viewBox="0 0 860 660"
          className="w-full h-full overflow-visible"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Interactive Organisational Tree showing Open Civic AI Lab Thematic Areas and Constitutional Roots"
          role="img"
        >
          <defs>
            {/* Tech Gradient Definitions */}
            <linearGradient id="trunkGrad" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#0B2545" />
              <stop offset="60%" stopColor="#1A365D" />
              <stop offset="100%" stopColor="#243B53" />
            </linearGradient>

            <linearGradient id="goldBranchGrad" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#1A365D" />
              <stop offset="50%" stopColor="#D49B24" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>

            <linearGradient id="techBranchGrad" x1="100%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#1A365D" />
              <stop offset="60%" stopColor="#0284C7" />
              <stop offset="100%" stopColor="#38BDF8" />
            </linearGradient>

            <linearGradient id="cultBranchGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1A365D" />
              <stop offset="60%" stopColor="#059669" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>

            <filter id="nodeGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="#0B2545" floodOpacity="0.18" />
              <feDropShadow dx="0" dy="1" stdDeviation="3" floodColor="#D49B24" floodOpacity="0.25" />
            </filter>

            <filter id="activeGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="8" stdDeviation="14" floodColor="#D49B24" floodOpacity="0.45" />
            </filter>
          </defs>

          {/* ======================================================== */}
          {/* SECTION 1: ROOTS (Vision, Constitutional Values & Devolution) */}
          {/* ======================================================== */}
          <g className="anim-roots" id="tree-roots">
            {/* Ground / Foundation Horizon Arc */}
            <path
              d="M 120 540 Q 430 525 740 540"
              fill="none"
              stroke="#CBD5E1"
              strokeWidth="1.5"
              strokeDasharray="4 6"
              className="opacity-70"
            />

            {/* Root Pathways radiating to bedrock */}
            {/* Far Left Root: Article 35 (Access to Information) */}
            <path
              d="M 430 515 C 380 540 280 560 170 595"
              fill="none"
              stroke="#64748B"
              strokeWidth="3.5"
              strokeLinecap="round"
              className="transition-all duration-300"
            />
            <path
              d="M 320 548 C 260 575 210 610 140 625"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Mid Left Root: Public Trust & Transparency */}
            <path
              d="M 430 515 C 400 550 350 580 290 620"
              fill="none"
              stroke="#64748B"
              strokeWidth="3.5"
              strokeLinecap="round"
            />

            {/* Central Root: SHA-256 Chained Integrity */}
            <path
              d="M 430 515 C 430 555 430 595 430 635"
              fill="none"
              stroke="#64748B"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M 430 515 C 430 555 430 595 430 635"
              fill="none"
              stroke="#D49B24"
              strokeWidth="1.5"
              className="data-circuit opacity-60"
            />

            {/* Mid Right Root: Article 119 (Public Petitions) */}
            <path
              d="M 430 515 C 460 550 510 580 570 620"
              fill="none"
              stroke="#64748B"
              strokeWidth="3.5"
              strokeLinecap="round"
            />

            {/* Far Right Root: Devolved County Oversight */}
            <path
              d="M 430 515 C 480 540 580 560 690 595"
              fill="none"
              stroke="#64748B"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M 540 548 C 600 575 650 610 720 625"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* Root Digital Nodes (Small Foundation Chips) */}
            <circle cx="170" cy="595" r="4.5" fill="#0B2545" stroke="#D49B24" strokeWidth="2" />
            <circle cx="290" cy="620" r="4.5" fill="#0B2545" stroke="#D49B24" strokeWidth="2" />
            <circle cx="430" cy="635" r="5" fill="#D49B24" stroke="#0B2545" strokeWidth="2" />
            <circle cx="570" cy="620" r="4.5" fill="#0B2545" stroke="#D49B24" strokeWidth="2" />
            <circle cx="690" cy="595" r="4.5" fill="#0B2545" stroke="#D49B24" strokeWidth="2" />

            {/* Root Foundation Labels */}
            <g className="text-[10px] font-bold fill-slate-500 uppercase tracking-wider">
              <text x="170" y="618" textAnchor="middle">
                Art. 35 Access
              </text>
              <text x="290" y="642" textAnchor="middle">
                Public Trust
              </text>
              <text x="430" y="655" textAnchor="middle" fill="#0B2545" fontWeight="800">
                Constitution of Kenya
              </text>
              <text x="570" y="642" textAnchor="middle">
                Devolution
              </text>
              <text x="690" y="618" textAnchor="middle">
                Art. 119 Petition
              </text>
            </g>
          </g>

          {/* ======================================================== */}
          {/* SECTION 2: TRUNK (Organisational Mission & Identity) */}
          {/* ======================================================== */}
          <g className="anim-trunk" id="tree-trunk">
            {/* Trunk Outer Flanks */}
            <path
              d="M 405 515 C 410 460 415 410 415 365"
              fill="none"
              stroke="#0B2545"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <path
              d="M 455 515 C 450 460 445 410 445 365"
              fill="none"
              stroke="#0B2545"
              strokeWidth="10"
              strokeLinecap="round"
            />

            {/* Core Trunk Data Highway */}
            <path
              d="M 430 515 L 430 360"
              fill="none"
              stroke="url(#trunkGrad)"
              strokeWidth="16"
              strokeLinecap="round"
            />
            <path
              d="M 430 510 L 430 365"
              fill="none"
              stroke="#FCE8AC"
              strokeWidth="3"
              className="data-circuit"
            />

            {/* Trunk Central Core Badge */}
            <g transform="translate(430, 440)">
              <rect
                x="-80"
                y="-24"
                width="160"
                height="48"
                rx="24"
                fill="#061528"
                stroke="#D49B24"
                strokeWidth="2"
                filter="url(#nodeGlow)"
              />
              <circle cx="-54" cy="0" r="12" fill="#D49B24" />
              <circle cx="-54" cy="0" r="5" fill="#061528" />
              <text
                x="14"
                y="-3"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="11"
                fontWeight="800"
                letterSpacing="0.05em"
              >
                OPEN CIVIC AI LAB
              </text>
              <text
                x="14"
                y="11"
                textAnchor="middle"
                fill="#FAD77A"
                fontSize="8.5"
                fontWeight="700"
                letterSpacing="0.08em"
              >
                SOVEREIGN CIVIC CORE
              </text>
            </g>
          </g>

          {/* ======================================================== */}
          {/* SECTION 3: THREE MAIN BRANCHES (Article 4 Thematic Areas) */}
          {/* ======================================================== */}
          <g className="anim-branches" id="tree-branches">
            {/* -------------------------------------------------------- */}
            {/* BRANCH 1: Technology & Society (Left Branch) */}
            {/* -------------------------------------------------------- */}
            <g
              id="branch-tech"
              className={`transition-all duration-300 ${
                anyHovered && !isTechActive ? 'opacity-35' : 'opacity-100'
              }`}
            >
              {/* Main Structural Branch to Technology & Society */}
              <path
                d="M 420 365 C 380 340 280 320 220 230"
                fill="none"
                stroke="url(#techBranchGrad)"
                strokeWidth={isTechActive ? 12 : 9}
                strokeLinecap="round"
                className="transition-all duration-300"
              />
              <path
                d="M 420 365 C 380 340 280 320 220 230"
                fill="none"
                stroke="#BAE6FD"
                strokeWidth="2"
                className="data-circuit"
              />

              {/* Secondary Sub-branches (Focus Area Circuit Buds) */}
              <path
                d="M 320 315 C 270 290 200 320 150 330"
                fill="none"
                stroke="#0284C7"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="150" cy="330" r="5" fill="#0284C7" />
              <text x="140" y="348" textAnchor="middle" fill="#0369A1" fontSize="9" fontWeight="700">
                Digital Rights
              </text>

              <path
                d="M 260 270 C 220 240 160 250 110 240"
                fill="none"
                stroke="#0284C7"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="110" cy="240" r="5" fill="#0284C7" />
              <text x="105" y="258" textAnchor="middle" fill="#0369A1" fontSize="9" fontWeight="700">
                Cybersecurity & GBV
              </text>

              <path
                d="M 220 230 C 180 180 160 140 140 100"
                fill="none"
                stroke="#0284C7"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="140" cy="100" r="4.5" fill="#38BDF8" />
              <text x="140" y="88" textAnchor="middle" fill="#0369A1" fontSize="9" fontWeight="700">
                Innovation
              </text>

              <path
                d="M 230 210 C 230 160 240 120 260 80"
                fill="none"
                stroke="#0284C7"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="260" cy="80" r="4.5" fill="#38BDF8" />
              <text x="265" y="70" textAnchor="middle" fill="#0369A1" fontSize="9" fontWeight="700">
                Digital Inclusion
              </text>
            </g>

            {/* -------------------------------------------------------- */}
            {/* BRANCH 2: Good Governance & Leadership (Center / Apex) */}
            {/* -------------------------------------------------------- */}
            <g
              id="branch-gov"
              className={`transition-all duration-300 ${
                anyHovered && !isGovActive ? 'opacity-35' : 'opacity-100'
              }`}
            >
              {/* Main Structural Branch to Good Governance */}
              <path
                d="M 430 360 C 430 300 430 250 430 140"
                fill="none"
                stroke="url(#goldBranchGrad)"
                strokeWidth={isGovActive ? 12 : 9}
                strokeLinecap="round"
                className="transition-all duration-300"
              />
              <path
                d="M 430 360 C 430 300 430 250 430 140"
                fill="none"
                stroke="#FEF08A"
                strokeWidth="2.5"
                className="data-circuit"
              />

              {/* Sub-branch Left: Social Accountability */}
              <path
                d="M 430 280 C 390 240 350 220 320 200"
                fill="none"
                stroke="#D49B24"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="320" cy="200" r="5" fill="#D49B24" />
              <text x="315" y="190" textAnchor="middle" fill="#926310" fontSize="9" fontWeight="700">
                Social Accountability
              </text>

              {/* Sub-branch Right: Democratic Participation */}
              <path
                d="M 430 280 C 470 240 510 220 540 200"
                fill="none"
                stroke="#D49B24"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="540" cy="200" r="5" fill="#D49B24" />
              <text x="545" y="190" textAnchor="middle" fill="#926310" fontSize="9" fontWeight="700">
                Participation
              </text>

              {/* Sub-branch Top Left: Public Oversight */}
              <path
                d="M 430 190 C 400 150 370 120 350 80"
                fill="none"
                stroke="#D49B24"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="350" cy="80" r="4.5" fill="#F59E0B" />
              <text x="345" y="68" textAnchor="middle" fill="#926310" fontSize="9" fontWeight="700">
                Public Oversight
              </text>

              {/* Sub-branch Top Right: Rule of Law & Ethics */}
              <path
                d="M 430 190 C 460 150 490 120 510 80"
                fill="none"
                stroke="#D49B24"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="510" cy="80" r="4.5" fill="#F59E0B" />
              <text x="515" y="68" textAnchor="middle" fill="#926310" fontSize="9" fontWeight="700">
                Rule of Law
              </text>
            </g>

            {/* -------------------------------------------------------- */}
            {/* BRANCH 3: Culture & Heritage (Right Branch) */}
            {/* -------------------------------------------------------- */}
            <g
              id="branch-cult"
              className={`transition-all duration-300 ${
                anyHovered && !isCultActive ? 'opacity-35' : 'opacity-100'
              }`}
            >
              {/* Main Structural Branch to Culture & Heritage */}
              <path
                d="M 440 365 C 480 340 580 320 640 230"
                fill="none"
                stroke="url(#cultBranchGrad)"
                strokeWidth={isCultActive ? 12 : 9}
                strokeLinecap="round"
                className="transition-all duration-300"
              />
              <path
                d="M 440 365 C 480 340 580 320 640 230"
                fill="none"
                stroke="#A7F3D0"
                strokeWidth="2"
                className="data-circuit"
              />

              {/* Secondary Sub-branches (Focus Area Circuit Buds) */}
              <path
                d="M 540 315 C 590 290 660 320 710 330"
                fill="none"
                stroke="#059669"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="710" cy="330" r="5" fill="#059669" />
              <text x="720" y="348" textAnchor="middle" fill="#047857" fontSize="9" fontWeight="700">
                Preservation
              </text>

              <path
                d="M 600 270 C 640 240 700 250 750 240"
                fill="none"
                stroke="#059669"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="750" cy="240" r="5" fill="#059669" />
              <text x="755" y="258" textAnchor="middle" fill="#047857" fontSize="9" fontWeight="700">
                Heritage Docs
              </text>

              <path
                d="M 640 230 C 680 180 700 140 720 100"
                fill="none"
                stroke="#059669"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="720" cy="100" r="4.5" fill="#34D399" />
              <text x="725" y="88" textAnchor="middle" fill="#047857" fontSize="9" fontWeight="700">
                Indigenous Knowledge
              </text>

              <path
                d="M 630 210 C 630 160 620 120 600 80"
                fill="none"
                stroke="#059669"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle cx="600" cy="80" r="4.5" fill="#34D399" />
              <text x="595" y="70" textAnchor="middle" fill="#047857" fontSize="9" fontWeight="700">
                Arts & Economy
              </text>
            </g>
          </g>

          {/* ======================================================== */}
          {/* SECTION 4: INTERACTIVE THEMATIC-AREA GATEWAYS (HTML in SVG) */}
          {/* ======================================================== */}
          {/* Node 1: Technology & Society (Left Gateway) */}
          <foreignObject
            x="70"
            y="135"
            width="250"
            height="115"
            className="overflow-visible anim-nodes"
          >
            <div
              onMouseEnter={() => setHoveredBranch('tech')}
              onMouseLeave={() => setHoveredBranch(null)}
              className="w-full h-full"
            >
              <Link
                to={`/thematic-areas/${techArea?.slug || 'technology-and-society'}`}
                className={`group block w-full p-3.5 rounded-2xl border transition-all duration-300 shadow-md ${
                  isTechActive
                    ? 'bg-white border-sky-500 ring-4 ring-sky-500/20 shadow-xl -translate-y-1'
                    : 'bg-white/95 border-slate-200/90 hover:border-sky-400 hover:shadow-lg'
                } focus:outline-none focus:ring-4 focus:ring-sky-500/40`}
                aria-label={`Navigate to ${techArea?.name || 'Technology and Society'} - ${techCount} Focus Areas`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600 group-hover:scale-110 transition-transform">
                      <Cpu className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-700 bg-sky-100/70 px-2 py-0.5 rounded-full border border-sky-200">
                      Pillar 4.1
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                    {techCount} Focus Areas
                  </span>
                </div>
                <h3 className="text-xs font-black text-navy-950 group-hover:text-sky-700 transition-colors leading-snug line-clamp-1">
                  {techArea?.name || 'Technology and Society'}
                </h3>
                <div className="mt-1 flex items-center justify-between text-[11px] font-bold text-sky-600 pt-1 border-t border-slate-100">
                  <span>Explore Focus Areas</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </div>
          </foreignObject>

          {/* Node 2: Good Governance & Leadership (Center Gateway) */}
          <foreignObject
            x="305"
            y="20"
            width="250"
            height="115"
            className="overflow-visible anim-nodes"
          >
            <div
              onMouseEnter={() => setHoveredBranch('gov')}
              onMouseLeave={() => setHoveredBranch(null)}
              className="w-full h-full"
            >
              <Link
                to={`/thematic-areas/${govArea?.slug || 'good-governance-and-leadership'}`}
                className={`group block w-full p-3.5 rounded-2xl border transition-all duration-300 shadow-md ${
                  isGovActive
                    ? 'bg-white border-gold-500 ring-4 ring-gold-500/25 shadow-xl -translate-y-1'
                    : 'bg-white/95 border-slate-200/90 hover:border-gold-400 hover:shadow-lg'
                } focus:outline-none focus:ring-4 focus:ring-gold-500/40`}
                aria-label={`Navigate to ${govArea?.name || 'Good Governance and Leadership'} - ${govCount} Focus Areas`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gold-50 border border-gold-200 flex items-center justify-center text-gold-600 group-hover:scale-110 transition-transform">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-gold-900 bg-gold-100 px-2 py-0.5 rounded-full border border-gold-300">
                      Pillar 4.2
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                    {govCount} Focus Areas
                  </span>
                </div>
                <h3 className="text-xs font-black text-navy-950 group-hover:text-gold-700 transition-colors leading-snug line-clamp-1">
                  {govArea?.name || 'Good Governance & Leadership'}
                </h3>
                <div className="mt-1 flex items-center justify-between text-[11px] font-bold text-gold-600 pt-1 border-t border-slate-100">
                  <span>Explore Focus Areas</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </div>
          </foreignObject>

          {/* Node 3: Culture & Heritage (Right Gateway) */}
          <foreignObject
            x="540"
            y="135"
            width="250"
            height="115"
            className="overflow-visible anim-nodes"
          >
            <div
              onMouseEnter={() => setHoveredBranch('cult')}
              onMouseLeave={() => setHoveredBranch(null)}
              className="w-full h-full"
            >
              <Link
                to={`/thematic-areas/${cultArea?.slug || 'culture-and-heritage'}`}
                className={`group block w-full p-3.5 rounded-2xl border transition-all duration-300 shadow-md ${
                  isCultActive
                    ? 'bg-white border-emerald-500 ring-4 ring-emerald-500/20 shadow-xl -translate-y-1'
                    : 'bg-white/95 border-slate-200/90 hover:border-emerald-400 hover:shadow-lg'
                } focus:outline-none focus:ring-4 focus:ring-emerald-500/40`}
                aria-label={`Navigate to ${cultArea?.name || 'Culture and Heritage'} - ${cultCount} Focus Areas`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                      <Landmark className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-100/80 px-2 py-0.5 rounded-full border border-emerald-200">
                      Pillar 4.3
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                    {cultCount} Focus Areas
                  </span>
                </div>
                <h3 className="text-xs font-black text-navy-950 group-hover:text-emerald-700 transition-colors leading-snug line-clamp-1">
                  {cultArea?.name || 'Culture and Heritage'}
                </h3>
                <div className="mt-1 flex items-center justify-between text-[11px] font-bold text-emerald-600 pt-1 border-t border-slate-100">
                  <span>Explore Focus Areas</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </div>
          </foreignObject>
        </svg>
      </div>

      {/* Mobile-Friendly Companion Cards (Visible on smaller viewports where SVG text is scaled down) */}
      <div className="w-full mt-4 md:hidden grid grid-cols-1 sm:grid-cols-3 gap-3 px-2">
        <Link
          to={`/thematic-areas/${techArea?.slug || 'technology-and-society'}`}
          className="flex items-center justify-between p-3.5 rounded-xl bg-white border border-sky-200 shadow-xs hover:border-sky-400 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-navy-950 block">
                {techArea?.name || 'Technology and Society'}
              </span>
              <span className="text-[11px] text-slate-500">{techCount} Focus Areas</span>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-sky-600 shrink-0" />
        </Link>

        <Link
          to={`/thematic-areas/${govArea?.slug || 'good-governance-and-leadership'}`}
          className="flex items-center justify-between p-3.5 rounded-xl bg-white border border-gold-200 shadow-xs hover:border-gold-400 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gold-50 text-gold-600 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-navy-950 block">
                {govArea?.name || 'Good Governance & Leadership'}
              </span>
              <span className="text-[11px] text-slate-500">{govCount} Focus Areas</span>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-gold-600 shrink-0" />
        </Link>

        <Link
          to={`/thematic-areas/${cultArea?.slug || 'culture-and-heritage'}`}
          className="flex items-center justify-between p-3.5 rounded-xl bg-white border border-emerald-200 shadow-xs hover:border-emerald-400 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <Landmark className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-navy-950 block">
                {cultArea?.name || 'Culture and Heritage'}
              </span>
              <span className="text-[11px] text-slate-500">{cultCount} Focus Areas</span>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-emerald-600 shrink-0" />
        </Link>
      </div>
    </div>
  );
}

