import React, { useEffect, useState } from 'react';
import {
  MapPin,
  Mail,
  Phone,
  Clock,
  Globe,
  Info,
  ShieldAlert,
  Building,
  CheckCircle2
} from 'lucide-react';
import { OrganisationSettings } from '../../types';
import { contactApi } from '../../services/api';
import { useSeoPageData } from '../../seo/SeoContext';

interface OrganisationContactDetailsProps {
  variant?: 'full' | 'compact' | 'card';
  className?: string;
  showMapPlaceholder?: boolean;
}

export default function OrganisationContactDetails({
  variant = 'full',
  className = '',
  showMapPlaceholder = true
}: OrganisationContactDetailsProps) {
  const { data: initialSettings } = useSeoPageData<OrganisationSettings>('organisationContact');
  const [settings, setSettings] = useState<OrganisationSettings | null>(initialSettings);
  const [loading, setLoading] = useState(!initialSettings);

  useEffect(() => {
    let isMounted = true;
    contactApi
      .getContactInfo()
      .then((res) => {
        if (isMounted) {
          const value = res?.data || res;
          if (!value || typeof value !== 'object') {
            setSettings(null);
            return;
          }
          const contact = value as Record<string, unknown>;
          setSettings({
            id: typeof contact.id === 'number' ? contact.id : 0,
            organisation_name: String(contact.organisation_name ?? contact.name ?? ''),
            official_email: String(contact.official_email ?? ''),
            primary_phone: String(contact.primary_phone ?? ''),
            alternative_phone: typeof contact.alternative_phone === 'string' ? contact.alternative_phone : null,
            official_website_url: typeof contact.official_website_url === 'string'
              ? contact.official_website_url
              : typeof contact.website_url === 'string' ? contact.website_url : null,
            country: String(contact.country ?? ''),
            county: String(contact.county ?? ''),
            city: String(contact.city ?? ''),
            physical_address: String(contact.physical_address ?? ''),
            building_or_street: typeof contact.building_or_street === 'string' ? contact.building_or_street : null,
            postal_address: typeof contact.postal_address === 'string' ? contact.postal_address : null,
            postal_code: typeof contact.postal_code === 'string' ? contact.postal_code : null,
            general_enquiries_email: String(contact.general_enquiries_email ?? ''),
            partnership_enquiries_email: typeof contact.partnership_enquiries_email === 'string'
              ? contact.partnership_enquiries_email
              : typeof contact.partnerships_email === 'string' ? contact.partnerships_email : null,
            public_engagement_email: typeof contact.public_engagement_email === 'string' ? contact.public_engagement_email : null,
            office_working_hours: typeof contact.office_working_hours === 'string'
              ? contact.office_working_hours
              : typeof contact.working_hours === 'string' ? contact.working_hours : null,
            additional_contact_instructions: typeof contact.additional_contact_instructions === 'string'
              ? contact.additional_contact_instructions
              : typeof contact.contact_instructions === 'string' ? contact.contact_instructions : null,
            is_publicly_visible: contact.is_publicly_visible !== false,
            show_physical_address: contact.show_physical_address === true
              || Boolean(contact.physical_address || contact.building_or_street || contact.postal_address),
            show_phone_numbers: contact.show_phone_numbers === true
              || Boolean(contact.primary_phone || contact.alternative_phone),
            show_working_hours: contact.show_working_hours === true || Boolean(contact.working_hours || contact.office_working_hours),
          });
        }
      })
      .catch(() => {
        if (isMounted) setSettings(null);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className={`space-y-4 animate-pulse ${className}`}>
        <div className="h-6 bg-slate-200 rounded w-2/3" />
        <div className="h-4 bg-slate-200 rounded w-1/2" />
        <div className="h-24 bg-slate-100 rounded-lg" />
      </div>
    );
  }

  if (!settings || !settings.is_publicly_visible) {
    return null;
  }

  if (variant === 'compact') {
    return (
      <div className={`space-y-2 text-xs text-slate-400 ${className}`}>
        {settings.general_enquiries_email && (
          <div className="flex items-center gap-2">
            <Mail className="w-3.5 h-3.5 text-gold-400 shrink-0" />
            <a
              href={`mailto:${settings.general_enquiries_email}`}
              className="hover:text-white transition-colors"
            >
              {settings.general_enquiries_email}
            </a>
          </div>
        )}
        {settings.show_phone_numbers && settings.primary_phone && (
          <div className="flex items-center gap-2">
            <Phone className="w-3.5 h-3.5 text-gold-400 shrink-0" />
            <a
              href={`tel:${settings.primary_phone}`}
              className="hover:text-white transition-colors"
            >
              {settings.primary_phone}
            </a>
          </div>
        )}
        {settings.show_physical_address && settings.city && (
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-gold-400 shrink-0" />
            <span>
              {settings.building_or_street ? `${settings.building_or_street}, ` : ''}
              {settings.city}, {settings.country}
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Organisation Identity Header */}
      <div className="bg-gradient-to-br from-navy-900 to-navy-950 text-white p-6 rounded-2xl border border-navy-800 shadow-md">
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-gold-500/20 text-gold-400 border border-gold-500/30">
            <Building className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold tracking-tight text-white">
              {settings.organisation_name}
            </h3>
            <p className="text-xs text-gold-300 font-medium mt-0.5">
              Sovereign Digital Public Infrastructure
            </p>
            {settings.official_website_url && (
              <a
                href={settings.official_website_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white mt-2 transition-colors"
              >
                <Globe className="w-3.5 h-3.5 text-gold-400" />
                {settings.official_website_url.replace(/^https?:\/\//, '')}
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Physical Address Section */}
      {settings.show_physical_address && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-navy-900 font-bold text-sm">
            <MapPin className="w-4 h-4 text-gold-600" />
            <h4>Physical & Postal Location</h4>
          </div>
          <div className="text-sm text-slate-600 space-y-1.5 pl-6">
            {settings.physical_address && (
              <p className="font-medium text-slate-800">{settings.physical_address}</p>
            )}
            {settings.building_or_street && <p>{settings.building_or_street}</p>}
            <p>
              {settings.city}, {settings.county ? `${settings.county} County, ` : ''}
              {settings.country}
            </p>
            {settings.postal_address && (
              <p className="text-xs text-slate-500">
                P.O. Box {settings.postal_address}
                {settings.postal_code ? `, ${settings.postal_code}` : ''}
              </p>
            )}
          </div>

          {showMapPlaceholder && (
            <div className="mt-4 rounded-xl overflow-hidden border border-slate-200 bg-slate-50 p-4 text-center">
              <div className="flex items-center justify-center gap-2 text-xs font-semibold text-slate-700">
                <MapPin className="w-4 h-4 text-red-500" />
                <span>Nairobi Headquarters • Devolution & Technology Hub</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Located near public transport hubs and civil society coordination centres.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Communications & Enquiries */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-navy-900 font-bold text-sm">
          <Mail className="w-4 h-4 text-gold-600" />
          <h4>Official Communications</h4>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm pl-6">
          {settings.general_enquiries_email && (
            <div>
              <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
                General Enquiries
              </span>
              <a
                href={`mailto:${settings.general_enquiries_email}`}
                className="text-navy-900 font-medium hover:text-gold-600 transition-colors"
              >
                {settings.general_enquiries_email}
              </a>
            </div>
          )}

          {settings.partnership_enquiries_email && (
            <div>
              <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Partnerships & Media
              </span>
              <a
                href={`mailto:${settings.partnership_enquiries_email}`}
                className="text-navy-900 font-medium hover:text-gold-600 transition-colors"
              >
                {settings.partnership_enquiries_email}
              </a>
            </div>
          )}

          {settings.public_engagement_email && (
            <div>
              <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Public Engagement
              </span>
              <a
                href={`mailto:${settings.public_engagement_email}`}
                className="text-navy-900 font-medium hover:text-gold-600 transition-colors"
              >
                {settings.public_engagement_email}
              </a>
            </div>
          )}

          {settings.official_email && (
            <div>
              <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Secretariat
              </span>
              <a
                href={`mailto:${settings.official_email}`}
                className="text-navy-900 font-medium hover:text-gold-600 transition-colors"
              >
                {settings.official_email}
              </a>
            </div>
          )}
        </div>

        {/* Telephone Contacts */}
        {settings.show_phone_numbers && (
          <div className="border-t border-slate-100 pt-4 pl-6">
            <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Direct Telephone Lines
            </span>
            <div className="flex flex-wrap gap-4 text-sm">
              {settings.primary_phone && (
                <a
                  href={`tel:${settings.primary_phone}`}
                  className="inline-flex items-center gap-1.5 font-medium text-navy-900 hover:text-gold-600 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-gold-600" />
                  {settings.primary_phone}
                </a>
              )}
              {settings.alternative_phone && (
                <a
                  href={`tel:${settings.alternative_phone}`}
                  className="inline-flex items-center gap-1.5 text-slate-600 hover:text-gold-600 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  {settings.alternative_phone}
                </a>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Office Working Hours & Advisory */}
      {settings.show_working_hours && settings.office_working_hours && (
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 text-sm space-y-2">
          <div className="flex items-center gap-2 font-bold text-navy-900">
            <Clock className="w-4 h-4 text-gold-600" />
            <h4>Working Hours</h4>
          </div>
          <p className="text-slate-600 pl-6">{settings.office_working_hours}</p>
          {settings.additional_contact_instructions && (
            <div className="mt-3 pl-6 pt-3 border-t border-slate-200/60 flex items-start gap-2 text-xs text-slate-500">
              <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <span>{settings.additional_contact_instructions}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

