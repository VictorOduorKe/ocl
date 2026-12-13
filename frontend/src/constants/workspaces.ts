export const ROLES = {
  ADMIN: 'Admin',
  MODERATOR: 'Moderator',
  ANALYST: 'Analyst',
  CITIZEN: 'Citizen',
  COUNTY_LIAISON: 'County Liaison',
} as const;

export const WORKSPACE_ROUTES = {
  Admin: '/admin',
  Moderator: '/moderator',
  Analyst: '/analyst',
  CountyLiaison: '/county-liaison',
  Citizen: '/dashboard',
};

export const WORKSPACE_LABELS = {
  Admin: 'Admin Governance',
  Moderator: 'Moderation Workspace',
  Analyst: 'Civic Analytics',
  CountyLiaison: 'County Liaison',
  Citizen: 'Citizen Dashboard',
};

export function getWorkspaceForUser(userOrRole: any): string {
  if (!userOrRole) return '/dashboard';
  const user = typeof userOrRole === 'object' ? userOrRole : { role: userOrRole };
  const role = (user.role || '').toString().toLowerCase();

  if (role === 'admin') {
    return WORKSPACE_ROUTES.Admin;
  }
  if (user.is_county_liaison || user.isCountyLiaison || role === 'county liaison' || role === 'liaison') {
    return WORKSPACE_ROUTES.CountyLiaison;
  }
  if (role === 'moderator') {
    return WORKSPACE_ROUTES.Moderator;
  }
  if (role === 'analyst') {
    return WORKSPACE_ROUTES.Analyst;
  }
  return WORKSPACE_ROUTES.Citizen;
}

export function getWorkspaceLabelForUser(userOrRole: any): string {
  if (!userOrRole) return 'Citizen Dashboard';
  const user = typeof userOrRole === 'object' ? userOrRole : { role: userOrRole };
  const role = (user.role || '').toString().toLowerCase();

  if (role === 'admin') return WORKSPACE_LABELS.Admin;
  if (user.is_county_liaison || user.isCountyLiaison || role === 'county liaison') return WORKSPACE_LABELS.CountyLiaison;
  if (role === 'moderator') return WORKSPACE_LABELS.Moderator;
  if (role === 'analyst') return WORKSPACE_LABELS.Analyst;
  return WORKSPACE_LABELS.Citizen;
}

export default {
  ROLES,
  WORKSPACE_ROUTES,
  WORKSPACE_LABELS,
  getWorkspaceForUser,
  getWorkspaceLabelForUser,
};
