import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SocialMediaLinks from './common/SocialMediaLinks';
import OrganisationContactDetails from './common/OrganisationContactDetails';
import NewsletterSubscriptionForm from './common/NewsletterSubscriptionForm';
import type { OrganisationDetail } from '../types';
import { organisationApi } from '../services/api';

export default function Footer() {
  const [details, setDetails] = useState<OrganisationDetail | null>(null);

  useEffect(() => {
    let isMounted = true;
    async function loadOrgDetails() {
      try {
        const res = await organisationApi.getPublicDetails();
        if (isMounted && res.data) {
          setDetails(res.data);
        }
      } catch (err) {
        // Silently fail gracefully on network or offline
      }
    }
    loadOrgDetails();
    return () => {
      isMounted = false;
    };
  }, []);

  const locationText = details
    ? [details.physical_address, details.building_street, details.city, details.country].filter(Boolean).join(', ')
    : null;

  return (
    <footer className="bg-navy-950 text-slate-300 border-t-4 border-gold-500">
      <div className="page-container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-8">
          {/* Identity & Social Links */}
          <div className="col-span-1 md:col-span-2 lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-xl font-extrabold text-white tracking-tight">
                {details?.org_name || 'CivicWatch AI Kenya'}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-gold-500/20 text-gold-400 border border-gold-500/40">
                KENYA
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Open Civic AI Lab is a sovereign digital public infrastructure platform empowering Kenyan citizens with AI-assisted incident verification, public service accountability, and transparent civic participation.
            </p>

            {/* Dynamic Social Media Links */}
            <div className="pt-2">
              <span className="block text-[11px] font-bold text-gold-400 uppercase tracking-wider mb-2">
                Connect With Us
              </span>
              <SocialMediaLinks variant="footer" />
            </div>

            {/* Dynamic Organisation Info (Compact) */}
            <div className="pt-2 border-t border-navy-800/80">
              <span className="block text-[11px] font-bold text-gold-400 uppercase tracking-wider mb-2">
                Secretariat & Headquarters
              </span>
              <OrganisationContactDetails variant="compact" />
            </div>
          </div>

          {/* Citizen Channels */}
          <div>
            <h3 className="text-xs font-bold text-gold-400 uppercase tracking-wider mb-3">
              Citizen Channels
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/contact" className="hover:text-white text-gold-300 font-semibold transition-colors flex items-center gap-1.5">
                  Contact & Secretariat
                </Link>
              </li>
              <li>
                <Link to="/reports/new" className="hover:text-white transition-colors">
                  Submit Civic Report
                </Link>
              </li>
              <li>
                <Link to="/alerts" className="hover:text-white transition-colors">
                  County Alerts Feed
                </Link>
              </li>
              <li>
                <Link to="/verify" className="hover:text-white transition-colors">
                  AI Fact Checking Engine
                </Link>
              </li>
              <li>
                <Link to="/participate/petitions" className="hover:text-white transition-colors">
                  Public Petitions
                </Link>
              </li>
              <li>
                <Link to="/participate/hearings" className="hover:text-white transition-colors">
                  County Budget Hearings
                </Link>
              </li>
              <li>
                <Link to="/participate/legislative" className="hover:text-white transition-colors">
                  Legislative Memoranda
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition-colors text-gold-400 font-semibold">
                  Contact & Enquiries
                </Link>
              </li>
            </ul>
          </div>

          {/* Governance & Article 4 Mandate */}
          <div>
            <h3 className="text-xs font-bold text-gold-400 uppercase tracking-wider mb-3">
              Governance & Integrity
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/thematic-areas" className="hover:text-white transition-colors text-gold-400 font-semibold">
                  Article 4 Thematic Areas
                </Link>
              </li>
              <li>
                <Link to="/programmes" className="hover:text-white transition-colors">
                  Operational Programmes
                </Link>
              </li>
              <li>
                <Link to="/roadmap" className="hover:text-white transition-colors">
                  16-Milestone Delivery Plan
                </Link>
              </li>
              <li>
                <Link to="/health" className="hover:text-white transition-colors">
                  System Health & SLA Status
                </Link>
              </li>
              <li>
                <Link to="/insights" className="hover:text-white transition-colors">
                  Civic Insights
                </Link>
              </li>
              <li>
                <Link to="/sources" className="hover:text-white transition-colors">
                  Canonical Sources
                </Link>
              </li>
            </ul>
          </div>

          {/* Email Subscription Section */}
          <div className="col-span-1 md:col-span-2 lg:col-span-1 space-y-3">
            <h3 className="text-xs font-bold text-gold-400 uppercase tracking-wider">
              Public Subscriptions
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Subscribe to official civic alerts, public participation calls, and organisation updates.
            </p>
            <NewsletterSubscriptionForm variant="footer" />
          </div>
        </div>

        {/* Footer Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-navy-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} Open Civic AI Lab Kenya. Built for transparency, public trust, and accountability.</p>
          <div className="flex items-center gap-2 text-slate-400">
            <span>Article 35 & 119 Compliant</span>
            <span>•</span>
            <Link to="/contact" className="hover:text-gold-400 transition-colors">
              Contact Us
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
