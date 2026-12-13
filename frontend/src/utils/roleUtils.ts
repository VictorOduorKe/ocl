import {
  ROLES,
  WORKSPACE_ROUTES,
  WORKSPACE_LABELS,
  getWorkspaceForUser,
  getWorkspaceLabelForUser
} from '../constants/workspaces';

export { ROLES, WORKSPACE_ROUTES, WORKSPACE_LABELS };

export const ADMIN_ROLES = [ROLES.ADMIN];

export function getWorkspacePath(userOrRole: any): string {
  return getWorkspaceForUser(userOrRole);
}

export function getWorkspaceLabel(userOrRole: any): string {
  return getWorkspaceLabelForUser(userOrRole);
}

export function resolvePostLoginDestination(intendedPath?: string | null, userOrRole?: any): string {
  let fallback = getWorkspacePath(userOrRole);
  if (!fallback || fallback === '/login') {
    fallback = '/dashboard';
  }
  if (!intendedPath || intendedPath === '/login' || intendedPath === '/register' || intendedPath === '/') {
    return fallback;
  }
  return intendedPath;
}
