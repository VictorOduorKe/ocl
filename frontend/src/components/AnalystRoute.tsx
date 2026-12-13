import React, { ReactNode } from 'react';
import RoleRoute from './RoleRoute';

export default function AnalystRoute({ children }: { children: ReactNode }) {
  return (
    <RoleRoute allowedRoles={['Admin', 'Analyst']} workspaceTitle="Civic Analytics Intelligence">
      {children}
    </RoleRoute>
  );
}
