import React, { ReactNode } from 'react';
import RoleRoute from './RoleRoute';

export default function CountyLiaisonRoute({ children }: { children: ReactNode }) {
  return (
    <RoleRoute
      allowedRoles={['Admin', 'County Liaison']}
      requireLiaison={true}
      workspaceTitle="County Liaison Operational Hub"
    >
      {children}
    </RoleRoute>
  );
}
