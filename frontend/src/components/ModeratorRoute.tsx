import React, { ReactNode } from 'react';
import RoleRoute from './RoleRoute';

export default function ModeratorRoute({ children }: { children: ReactNode }) {
  return (
    <RoleRoute allowedRoles={['Admin', 'Moderator']} workspaceTitle="Content Moderation Workspace">
      {children}
    </RoleRoute>
  );
}
