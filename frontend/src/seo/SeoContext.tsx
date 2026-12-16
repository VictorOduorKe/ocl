import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { seoApi } from '../services/api';
import { PublicSeoConfig, SeoPageData } from './types';

interface SeoContextValue {
  config: PublicSeoConfig | null;
  pageData: SeoPageData;
  setPageData: (key: string, value: unknown) => void;
}

const SeoContext = createContext<SeoContextValue | null>(null);

function getWindowConfig(): PublicSeoConfig | null {
  return typeof window === 'undefined' ? null : window.__OCL_SEO_CONFIG__ ?? null;
}

function getWindowPageData(): SeoPageData {
  return typeof window === 'undefined' ? {} : window.__OCL_PAGE_DATA__ ?? {};
}

export function SeoProvider({
  children,
  initialConfig,
  initialPageData,
}: {
  children: React.ReactNode;
  initialConfig?: PublicSeoConfig | null;
  initialPageData?: SeoPageData;
}) {
  const [config, setConfig] = useState<PublicSeoConfig | null>(
    () => initialConfig ?? getWindowConfig()
  );
  const [pageData, setPageDataState] = useState<SeoPageData>(
    () => initialPageData ?? getWindowPageData()
  );

  const setPageData = useCallback((key: string, value: unknown) => {
    setPageDataState((current) => ({ ...current, [key]: value }));
  }, []);

  useEffect(() => {
    let active = true;
    seoApi.getPublicConfig()
      .then((response) => {
        if (active && response?.success && response.data) {
          setConfig(response.data);
          window.__OCL_SEO_CONFIG__ = response.data;
        }
      })
      .catch((error: unknown) => {
        console.error('Unable to load public SEO settings.', error);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <SeoContext.Provider value={{ config, pageData, setPageData }}>
      {children}
    </SeoContext.Provider>
  );
}

export function useSeoContext(): SeoContextValue {
  const context = useContext(SeoContext);
  if (!context) {
    throw new Error('useSeoContext must be used within a SeoProvider');
  }
  return context;
}

export function useSeoPageData<T>(key: string): {
  data: T | null;
  setData: (value: T) => void;
} {
  const { pageData, setPageData } = useSeoContext();
  return {
    data: (pageData[key] as T | undefined) ?? null,
    setData: (value) => setPageData(key, value),
  };
}
