import React, { useEffect, useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Globe,
  Info,
  ShieldCheck,
  Building
} from 'lucide-react';
import { organisationApi } from '../services/api';
import { OrganisationDetail } from '../types';
import SocialMediaLinks from './SocialMediaLinks';

interface OrganisationContactDetailsProps {
  className?: string;
  showSocialMedia?: boolean;
}

export default function OrganisationContactDetails({
  className = '',
  showSocialMedia = true
}: OrganisationContactDetailsProps) {
  const [details, setDetails] = useState<OrganisationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    async function fetchOrgDetails() {
      try {
        const res = await organisationApi.getPublicDetails();
        if (isMounted && res.data) {
          setDetails(res.data);
        }
      } catch (err: any) {
        if (isMounted) setError(err.message || 'Unable to retrieve organisation details.');
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    fetchOrgDetails();
    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className={`space-y-6 animate-pulse p-6 bg-white rounded-2xl border border-slate-200 shadow-sm ${className}`}>
        <div className="h-6 w-3/4 bg-slate-200 rounded" />
        <div className="space-y-3">
          <div className="h-4 w-5/6 bg-slate-100 rounded" />
          <div className="h-4 w-2/3 bg-slate-100 rounded" />
          <div className="h-4 w-1/2 bg-slate-100 rounded" />
        </div>
      </div>
    );
  }

  if (error || !details) {
    return (
      <div className={`p-6 bg-amber-50 rounded-2xl border border-amber-200 text-amber-800 text-sm ${className}`}>
        <p className="font-semibold">Organisation information currently unavailable.</p>
        <p className="text-xs text-amber-700 mt-1">Please try again later or consult official gazetted notices.</p>
      </div>
    );
  }

  // Address assembly
  const addressParts = [
    details.physical_address,
    details.building_street,
    details.city,
    details.county ? `${details.county} County` : null,
    details.country
  ].filter(Boolean);

  const postalInfo = [
    details.postal_address,
    details.postal_code
  ].filter(Boolean).join(' ');

  return (
    <div className={`bg-gradient-to-b from-navy-950 to-navy-900 text-white rounded-2xl p-6 sm:p-8 shadow-xl border border-navy-800 relative overflow-hidden ${className}`}>
      {/* Decorative background glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-gold-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Organisation Identity */}
      <div className="relative mb-6 pb-6 border-b border-navy-800">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-gold-400 bg-gold-500/20 px-2.5 py-0.5 rounded-full border border-gold-500/30">
            Official Secretariat
          </span>
          {details.country && (
            <span className="text-xs font-semibold text-slate-400">
              {details.country}
            </span>
          )}
        </div>
        <h2 className="text-2xl font-black text-white tracking-tight">
          {details.org_name}
        </h2>
        {details.website_url && (
          <a
            href={details.website_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-gold-400 mt-1 transition-colors"
          >
            <Globe className="w-3.5 h-3.5 text-gold-400" />
            <span>{details.website_url.replace(/^https?:\/\//, '')}</span>
          </a>
        )}
      </div>

      <div className="relative space-y-6 text-sm text-slate-300">
        {/* Physical & Postal Address */}
        {(addressParts.length > 0 || postalInfo) && (
          <div className="flex items-start gap-3.5">
            <div className="p-2 rounded-xl bg-navy-800/80 border border-navy-700 text-gold-400 shrink-0 mt-0.5">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Physical & Postal Location
              </h3>
              {addressParts.length > 0 && (
                <p className="text-white font-medium leading-relaxed">
                  {addressParts.join(', ')}
                </p>
              )}
              {postalInfo && (
                <p className="text-slate-400 text-xs mt-0.5">
                  Postal: {postalInfo}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Telephone Contacts */}
        {(details.primary_phone || details.secondary_phone) && (
          <div className="flex items-start gap-3.5">
            <div className="p-2 rounded-xl bg-navy-800/80 border border-navy-700 text-gold-400 shrink-0 mt-0.5">
              <Phone className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Direct Telephony
              </h3>
              {details.primary_phone && (
                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${details.primary_phone.replace(/\s+/g, '')}`}
                    className="text-white hover:text-gold-400 font-semibold transition-colors"
                  >
                    {details.primary_phone}
                  </a>
                  <span className="text-[10px] text-slate-400 bg-navy-800 px-1.5 py-0.5 rounded">Primary</span>
                </div>
              )}
              {details.secondary_phone && (
                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${details.secondary_phone.replace(/\s+/g, '')}`}
                    className="text-slate-300 hover:text-gold-400 text-xs transition-colors"
                  >
                    {details.secondary_phone}
                  </a>
                  <span className="text-[10px] text-slate-400 bg-navy-800 px-1.5 py-0.5 rounded">Alternative</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Email Addresses */}
        <div className="flex items-start gap-3.5">
          <div className="p-2 rounded-xl bg-navy-800/80 border border-navy-700 text-gold-400 shrink-0 mt-0.5">
            <Mail className="w-4 h-4" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              Official Email Channels
            </h3>
            {details.official_email && (
              <div>
                <a
                  href={`mailto:${details.official_email}`}
                  className="text-white hover:text-gold-400 font-medium transition-colors"
                >
                  {details.official_email}
                </a>
                <span className="text-[10px] text-slate-400 block">General & Official Correspondence</span>
              </div>
            )}
            {details.partnerships_email && (
              <div className="pt-1">
                <a
                  href={`mailto:${details.partnerships_email}`}
                  className="text-slate-200 hover:text-gold-400 text-xs transition-colors"
                >
                  {details.partnerships_email}
                </a>
                <span className="text-[10px] text-slate-400 block">Civil Society & Institutional Partnerships</span>
              </div>
            )}
            {details.public_engagement_email && (
              <div className="pt-1">
                <a
                  href={`mailto:${details.public_engagement_email}`}
                  className="text-slate-200 hover:text-gold-400 text-xs transition-colors"
                >
                  {details.public_engagement_email}
                </a>
                <span className="text-[10px] text-slate-400 block">Public Hearings & Civic Submissions</span>
              </div>
            )}
          </div>
        </div>

        {/* Working Hours */}
        {details.working_hours && (
          <div className="flex items-start gap-3.5">
            <div className="p-2 rounded-xl bg-navy-800/80 border border-navy-700 text-gold-400 shrink-0 mt-0.5">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
                Office Working Hours
              </h3>
              <p className="text-white font-medium">
                {details.working_hours}
              </p>
            </div>
          </div>
        )}

        {/* Contact Instructions / Guidance */}
        {details.contact_instructions && (
          <div className="p-4 rounded-xl bg-navy-900/90 border border-navy-800 text-xs text-slate-300 leading-relaxed flex items-start gap-2.5">
            <Info className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-gold-400 block mb-0.5">Citizen Advisory</span>
              {details.contact_instructions}
            </div>
          </div>
        )}

        {/* Dynamic Social Media Section */}
        {showSocialMedia && (
          <div className="pt-4 border-t border-navy-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Official Social Networks & Channels
            </h3>
            <SocialMediaLinks showLabels={true} className="grid grid-cols-2 gap-2" />
          </div>
        )}
      </div>

      <div className="mt-8 pt-4 border-t border-navy-800/60 flex items-center justify-between text-[11px] text-slate-400">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          Verified Sovereign Registry
        </span>
        <span>Kenya Data Protection Act 2019</span>
      </div>
    </div>
  );
}
