import React, { ReactNode } from 'react';
import RoleRoute from './RoleRoute';

export default function AdminRoute({ children }: { children: ReactNode }) {
  return (
    <RoleRoute allowedRoles={['Admin']} workspaceTitle="System Administration">
      {children}
    </RoleRoute>
  );
}
