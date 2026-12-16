import React from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { AppRoutes } from '../App';
import { AuthProvider } from '../context/AuthContext';
import { NotificationProvider } from '../context/NotificationContext';
import { SeoProvider } from './SeoContext';
import { PublicSeoConfig, SeoPageData } from './types';

export function renderPublicRoute(
  path: string,
  config: PublicSeoConfig,
  pageData: SeoPageData
): string {
  return renderToString(
    <StaticRouter location={path}>
      <AuthProvider>
        <NotificationProvider>
          <SeoProvider initialConfig={config} initialPageData={pageData}>
            <AppRoutes />
          </SeoProvider>
        </NotificationProvider>
      </AuthProvider>
    </StaticRouter>
  );
}
