import React, { useEffect, useState } from 'react';
import { SocialMediaAccount } from '../../types';
import { contactApi } from '../../services/api';
import SocialMediaIcon from './SocialMediaIcon';

interface SocialMediaLinksProps {
  className?: string;
  itemClassName?: string;
  iconSize?: number;
  showLabels?: boolean;
  variant?: 'footer' | 'card' | 'inline';
}

const getAccountLabel = (account: SocialMediaAccount) =>
  account.platform_label || account.label || account.platform;
const getAccountUrl = (account: SocialMediaAccount) => account.account_url || account.url;

export default function SocialMediaLinks({
  className = '',
  itemClassName = '',
  iconSize = 18,
  showLabels = false,
  variant = 'inline'
}: SocialMediaLinksProps) {
  const [accounts, setAccounts] = useState<SocialMediaAccount[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    contactApi
      .getSocialMedia()
      .then((res) => {
        if (isMounted) {
          if (res?.data && Array.isArray(res.data)) {
            setAccounts(res.data);
          } else if (Array.isArray(res)) {
            setAccounts(res);
          }
        }
      })
      .catch(() => {
        // Silent failure or empty accounts fallback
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
      <div className={`flex items-center gap-2 animate-pulse ${className}`}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="w-8 h-8 rounded-full bg-slate-200 dark:bg-navy-800" />
        ))}
      </div>
    );
  }

  if (accounts.length === 0) {
    return null;
  }

  if (variant === 'footer') {
    return (
      <div className={`flex flex-wrap items-center gap-2 ${className}`}>
        {accounts.map((acc) => (
          <a
            key={acc.id}
            href={getAccountUrl(acc)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Follow Open Civic AI Lab on ${getAccountLabel(acc)}`}
            title={getAccountLabel(acc)}
            className={`p-2  cursor-pointer rounded-lg bg-navy-900 border border-navy-800 text-slate-400 hover:text-gold-400 hover:border-gold-500/50 hover:bg-navy-850 transition-all focus:outline-none focus:ring-2 focus:ring-gold-500/40 ${itemClassName}`}
          >
            <SocialMediaIcon platform={acc.platform} size={iconSize} />
            {showLabels && <span className="ml-2 text-xs font-medium">{getAccountLabel(acc)}</span>}
          </a>
        ))}
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <div className={`grid grid-cols-2 sm:grid-cols-3 gap-2.5 ${className}`}>
        {accounts.map((acc) => (
          <a
            key={acc.id}
            href={getAccountUrl(acc)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${getAccountLabel(acc)}`}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 hover:border-gold-500 hover:bg-white text-slate-700 hover:text-navy-950 transition-all shadow-2xs group ${itemClassName}`}
          >
            <div className="p-1 rounded bg-slate-200/60 text-slate-600 group-hover:text-gold-600 group-hover:bg-gold-50 transition-colors">
              <SocialMediaIcon platform={acc.platform} size={iconSize} />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-semibold truncate leading-tight">
                {getAccountLabel(acc)}
              </span>
              {acc.handle_or_account_name && (
                <span className="text-[10px] text-slate-500 truncate leading-tight">
                  {acc.handle_or_account_name}
                </span>
              )}
            </div>
          </a>
        ))}
      </div>
    );
  }

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {accounts.map((acc) => (
        <a
          key={acc.id}
          href={getAccountUrl(acc)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={getAccountLabel(acc)}
          title={getAccountLabel(acc)}
          className={`p-2 rounded-full bg-slate-100 hover:bg-gold-100 text-slate-600 hover:text-navy-900 transition-colors ${itemClassName}`}
        >
          <SocialMediaIcon platform={acc.platform} size={iconSize} />
          {showLabels && <span className="ml-1.5 text-xs font-medium">{getAccountLabel(acc)}</span>}
        </a>
      ))}
    </div>
  );
}

