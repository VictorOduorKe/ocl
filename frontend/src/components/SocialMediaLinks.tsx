import React, { useEffect, useState } from 'react';
import { socialMediaApi } from '../services/api';
import { SocialMediaLink } from '../types';
import SocialMediaIcon from './SocialMediaIcon';

interface SocialMediaLinksProps {
  className?: string;
  iconClassName?: string;
  showLabels?: boolean;
}

export default function SocialMediaLinks({
  className = 'flex flex-wrap items-center gap-3',
  iconClassName = 'w-5 h-5',
  showLabels = false
}: SocialMediaLinksProps) {
  const [links, setLinks] = useState<SocialMediaLink[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function fetchLinks() {
      try {
        const res = await socialMediaApi.getPublicLinks();
        if (isMounted && res.data) {
          setLinks(res.data);
        }
      } catch (err) {
        console.error('Failed to load social media links:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    fetchLinks();
    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center gap-2 animate-pulse py-2">
        <div className="w-8 h-8 rounded-full bg-slate-700/50" />
        <div className="w-8 h-8 rounded-full bg-slate-700/50" />
        <div className="w-8 h-8 rounded-full bg-slate-700/50" />
      </div>
    );
  }

  if (links.length === 0) {
    return null;
  }

  return (
    <div className={className} role="list" aria-label="Official Social Media Channels">
      {links.map((link) => (
        <a
          key={link.id}
          href={link.profile_url}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-2 p-2 rounded-lg bg-navy-900/60 text-slate-300 hover:text-white hover:bg-gold-500/20 border border-navy-700/80 hover:border-gold-500/40 transition-all duration-200"
          title={`${link.platform_name}${link.handle ? ` (${link.handle})` : ''}`}
          aria-label={`Visit our ${link.platform_name} page`}
        >
          <SocialMediaIcon
            platform={link.platform}
            className={`${iconClassName} text-gold-400 group-hover:text-gold-300 transition-colors`}
          />
          {showLabels && (
            <span className="text-xs font-semibold text-slate-200 group-hover:text-white">
              {link.platform_name}
            </span>
          )}
        </a>
      ))}
    </div>
  );
}
