import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  LogOut,
  User,
  BarChart3,
  ChevronDown,
  Vote,
  Calendar,
  Scale,
  Layers,
  Sparkles,
  TrendingUp,
  Database,
  Milestone,
  Activity,
  Home,
  Radio,
  ShieldCheck,
  Mail,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './notifications/NotificationBell';
import logoImg from '../assets/logo.jpg';
import { getWorkspacePath, getWorkspaceLabel } from '../utils/roleUtils';

interface SubMenuItem {
  label: string;
  to: string;
  description: string;
  icon: React.ElementType;
  match?: (pathname: string) => boolean;
}

type DropdownKey = 'participate' | 'initiatives' | 'resources';

interface DropdownGroupConfig {
  key: DropdownKey;
  label: string;
  to?: string;
  ariaLabel: string;
  items: SubMenuItem[];
}

const PARTICIPATE_ITEMS: SubMenuItem[] = [
  {
    label: 'Civic Petitions',
    to: '/participate/petitions',
    description: 'Sign & initiate Article 119 petitions',
    icon: Vote,
    match: (p) => p.startsWith('/participate/petitions') || p.startsWith('/petitions'),
  },
  {
    label: 'Budget Hearings',
    to: '/participate/hearings',
    description: 'County public finance consultations',
    icon: Calendar,
    match: (p) => p.startsWith('/participate/hearings') || p.startsWith('/hearings'),
  },
  {
    label: 'Legislative Memoranda',
    to: '/participate/legislative',
    description: 'Submit formal bill feedback',
    icon: Scale,
    match: (p) => p.startsWith('/participate/legislative') || p.startsWith('/legislative'),
  },
];

const INITIATIVES_ITEMS: SubMenuItem[] = [
  {
    label: 'Operational Programmes',
    to: '/programmes',
    description: 'Active civic initiatives & hubs',
    icon: Sparkles,
    match: (p) => p.startsWith('/programmes'),
  },
  {
    label: 'Article 4 Thematic Areas',
    to: '/thematic-areas',
    description: '3 core pillars & 17 focus areas',
    icon: Layers,
    match: (p) => p.startsWith('/thematic-areas'),
  },
];

const RESOURCES_ITEMS: SubMenuItem[] = [
  {
    label: 'Civic Insights',
    to: '/insights',
    description: 'Public reporting & resolution metrics',
    icon: TrendingUp,
    match: (p) => p.startsWith('/insights'),
  },
  {
    label: 'Canonical Sources',
    to: '/sources',
    description: 'Verified institutional data registries',
    icon: Database,
    match: (p) => p.startsWith('/sources'),
  },
  {
    label: 'Milestone Roadmap',
    to: '/roadmap',
    description: 'M0–M16 public delivery tracker',
    icon: Milestone,
    match: (p) => p.startsWith('/roadmap'),
  },
  {
    label: 'System Health & SLA',
    to: '/health',
    description: 'Live platform diagnostics & uptime',
    icon: Activity,
    match: (p) => p.startsWith('/health'),
  },
];

const DROPDOWN_GROUPS: DropdownGroupConfig[] = [
  {
    key: 'participate',
    label: 'Participate',
    to: '/participate/petitions',
    ariaLabel: 'Public Participation menu',
    items: PARTICIPATE_ITEMS,
  },
  {
    key: 'initiatives',
    label: 'Initiatives',
    to: '/programmes',
    ariaLabel: 'Initiatives and Mandate menu',
    items: INITIATIVES_ITEMS,
  },
  {
    key: 'resources',
    label: 'Resources',
    ariaLabel: 'Resources and Platform Info menu',
    items: RESOURCES_ITEMS,
  },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<DropdownKey | null>(null);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setOpenDropdown(null);
  }, [location.pathname]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  async function handleLogout() {
    setMobileMenuOpen(false);
    await logout();
    navigate('/');
  }

  const workspacePath = getWorkspacePath(user);
  const workspaceLabel = getWorkspaceLabel(user);
  const pathname = location.pathname;

  const isHomeActive = pathname === '/';
  const isAlertsActive = pathname.startsWith('/alerts');
  const isVerifyActive = pathname.startsWith('/verify');
  const isParticipateActive =
    pathname.startsWith('/participate') ||
    pathname.startsWith('/petitions') ||
    pathname.startsWith('/hearings') ||
    pathname.startsWith('/legislative') ||
    pathname.startsWith('/citizen/');
  const isInitiativesActive =
    pathname.startsWith('/thematic-areas') || pathname.startsWith('/programmes');
  const isResourcesActive =
    pathname.startsWith('/roadmap') ||
    pathname.startsWith('/insights') ||
    pathname.startsWith('/sources') ||
    pathname.startsWith('/health');
  const isContactActive = pathname.startsWith('/contact');

  const activeByKey: Record<DropdownKey, boolean> = {
    participate: isParticipateActive,
    initiatives: isInitiativesActive,
    resources: isResourcesActive,
  };

  const navLinkClass = (active: boolean) =>
    `px-2 xl:px-2.5 py-1.5 text-xs xl:text-[13px] font-semibold rounded-lg transition-colors whitespace-nowrap inline-flex items-center gap-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 ${
      active
        ? 'bg-navy-50 text-navy-950 ring-1 ring-navy-200/80'
        : 'text-slate-700 hover:text-navy-950 hover:bg-slate-50'
    }`;

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  /**const isParticipateActive =
    location.pathname.startsWith('/participate') ||
    location.pathname.startsWith('/petitions') ||
    location.pathname.startsWith('/hearings') ||
    location.pathname.startsWith('/legislative');
*/
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-slate-200 shadow-sm">
      <div className="page-container">
        <div className="flex items-center justify-between lg:grid lg:grid-cols-[auto_minmax(0,1fr)_auto] xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-center lg:gap-2 xl:gap-4 h-16">
          {/* LEFT REGION: Brand Logo & Organisation Identity */}
          <div className="flex items-center shrink-0 lg:justify-self-start">
            <Link
              to="/"
              aria-label="CivicWatch AI Kenya — Return to Home"
              className="flex items-center gap-2.5 text-left rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
            >
              <img
                src={logoImg}
                alt="CivicWatch AI Logo"
                className="w-9 h-9 object-contain rounded-lg border border-slate-200 shadow-xs shrink-0"
              />
              <div className="flex flex-col min-w-0">
                <span className="text-sm xl:text-base font-extrabold text-navy-900 tracking-tight leading-none flex items-center gap-1.5 whitespace-nowrap">
                  <span>CivicWatch AI</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-gold-100 text-gold-900 border border-gold-300 shrink-0 hidden sm:inline-block lg:hidden xl:inline-block">
                    KENYA
                  </span>
                </span>
                <span className="text-[11px] font-medium text-slate-500 tracking-normal mt-0.5 whitespace-nowrap lg:hidden xl:block">
                  Open Civic AI Lab
                </span>
              </div>
            </Link>
          </div>

          {/* CENTRE REGION: Primary Desktop Navigation */}
          <nav
            ref={navRef}
            aria-label="Primary navigation"
            className="hidden lg:flex items-center justify-center gap-0.5 xl:gap-1 lg:justify-self-center min-w-0"
          >

            <Link
              to="/alerts"
              aria-current={isAlertsActive ? 'page' : undefined}
              className={navLinkClass(isAlertsActive)}
            >
              Alerts
            </Link>

            <Link
              to="/verify"
              aria-current={isVerifyActive ? 'page' : undefined}
              className={navLinkClass(isVerifyActive)}
            >
              Fact Check
            </Link>

            {DROPDOWN_GROUPS.map((group) => {
              const isActive = activeByKey[group.key];
              const isOpen = openDropdown === group.key;

              return (
                <div
                  key={group.key}
                  className="relative inline-flex items-center"
                  onMouseEnter={() => setOpenDropdown(group.key)}
                  onMouseLeave={() =>
                    setOpenDropdown((prev) => (prev === group.key ? null : prev))
                  }
                >
                  {group.to ? (
                    <div
                      className={`inline-flex items-center rounded-lg transition-colors ${
                        isActive
                          ? 'bg-navy-50 text-navy-950 ring-1 ring-navy-200/80'
                          : 'text-slate-700 hover:text-navy-950 hover:bg-slate-50'
                      }`}
                    >
                      <Link
                        to={group.to}
                        aria-current={isActive ? 'page' : undefined}
                        className="pl-2 xl:pl-2.5 pr-0.5 py-1.5 text-xs xl:text-[13px] font-semibold whitespace-nowrap rounded-l-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
                      >
                        {group.label}
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          setOpenDropdown((prev) => (prev === group.key ? null : group.key))
                        }
                        aria-expanded={isOpen}
                        aria-haspopup="menu"
                        aria-label={`Toggle ${group.label} submenu`}
                        className="pr-1.5 pl-0.5 py-1.5 rounded-r-lg text-slate-500 hover:text-navy-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
                      >
                        <ChevronDown
                          className={`w-3.5 h-3.5 transition-transform duration-150 ${
                            isOpen ? 'rotate-180 text-navy-900' : ''
                          }`}
                        />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        setOpenDropdown((prev) => (prev === group.key ? null : group.key))
                      }
                      aria-expanded={isOpen}
                      aria-haspopup="menu"
                      className={navLinkClass(isActive)}
                    >
                      <span>{group.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-150 ${
                          isOpen ? 'rotate-180 text-navy-900' : ''
                        }`}
                      />
                    </button>
                  )}

                  {isOpen && (
                    <div
                      role="menu"
                      aria-label={group.ariaLabel}
                      className="absolute left-0 top-full pt-1.5 w-64 z-50"
                    >
                      <div className="bg-white rounded-xl border border-slate-200 shadow-lg p-1.5 space-y-0.5">
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          const itemActive = item.match ? item.match(pathname) : pathname === item.to;
                          return (
                            <Link
                              key={item.to}
                              to={item.to}
                              role="menuitem"
                              aria-current={itemActive ? 'page' : undefined}
                              onClick={() => setOpenDropdown(null)}
                              className={`flex items-start gap-2.5 px-3 py-2 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 ${
                                itemActive
                                  ? 'bg-navy-50 text-navy-950'
                                  : 'hover:bg-slate-50 text-slate-700 hover:text-navy-950'
                              }`}
                            >
                              <Icon className="w-4 h-4 text-gold-600 mt-0.5 shrink-0" />
                              <div className="min-w-0">
                                <div className="text-xs font-bold leading-tight">{item.label}</div>
                                <div className="text-[11px] text-slate-500 leading-snug">
                                  {item.description}
                                </div>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
 <Link
              to="/reports/new"
              aria-current={isContactActive ? 'page' : undefined}
              className={navLinkClass(isContactActive)}
            >
              Report an Issue
            </Link>
      
            <Link
              to="/contact"
              aria-current={isActive('/contact') ? 'page' : undefined}
              className={`px-2.5 py-1.5 xl:px-3 xl:py-2 text-xs xl:text-sm font-semibold rounded-lg transition-colors flex items-center gap-1 whitespace-nowrap ${
                isActive('/contact')
                  ? 'text-navy-950 bg-slate-100 font-bold border-b-2 border-gold-500 shadow-2xs'
                  : 'text-slate-700 hover:text-navy-950 hover:bg-slate-50'
              }`}
            >
              Contact
            </Link>
          </nav>

          {/* RIGHT REGION: Auth, Notifications, Workspace & Primary CTA */}
          <div className="hidden lg:flex items-center justify-end gap-1.5 xl:gap-2.5 shrink-0 lg:justify-self-end">
            {isAuthenticated ? (
              <div className="flex items-center gap-1.5 xl:gap-2">
                <NotificationBell />
                <Link
                  to={workspacePath}
                  aria-current={pathname === workspacePath ? 'page' : undefined}
                  className="px-2.5 xl:px-3 py-1.5 text-xs font-bold bg-navy-50 text-navy-900 border border-navy-200 rounded-lg hover:bg-navy-100 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
                >
                  <BarChart3 className="w-3.5 h-3.5 text-navy-700 shrink-0" />
                  <span>{workspaceLabel}</span>
                </Link>
                <div className="flex items-center gap-1 border-l border-slate-200 pl-1.5 xl:pl-2.5">
                  <Link
                    to="/profile"
                    title="My Profile"
                    aria-label="My Profile"
                    aria-current={pathname === '/profile' ? 'page' : undefined}
                    className="inline-flex items-center gap-1.5 px-2 py-1.5 text-xs font-semibold text-slate-700 hover:text-navy-950 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
                  >
                    <User className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span className="truncate max-w-[90px] xl:max-w-[110px] hidden xl:inline">
                      {user?.fullName?.split(' ')[0]}
                    </span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="p-1.5 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    title="Log Out"
                    aria-label="Log Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 xl:gap-2">
                <Link
                  to="/login"
                  className="px-2.5 xl:px-3.5 py-2 text-xs xl:text-[13px] font-semibold text-slate-700 hover:text-navy-950 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-3 xl:px-4 py-2 text-xs xl:text-[13px] font-semibold text-white bg-navy-900 hover:bg-navy-950 rounded-lg transition-colors border-b-2 border-gold-500 shadow-sm whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
                >
                  Join CivicWatch
                </Link>
              </div>
            )}
          </div>

          {/* COMPACT HEADER CONTROLS (Tablet < 1024px & Mobile) */}
          <div className="flex lg:hidden items-center gap-2">
            {isAuthenticated && <NotificationBell />}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-controls="mobile-navigation-drawer"
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-slate-700 hover:text-slate-950 hover:bg-slate-100 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Tablet & Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-navigation-drawer"
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-slate-200 bg-white px-4 sm:px-6 pt-3 pb-6 space-y-2 max-h-[calc(100vh-4rem)] overflow-y-auto shadow-lg"
        >
          <div className="space-y-1">
            <Link
              to="/"
              aria-current={isHomeActive ? 'page' : undefined}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2.5 text-sm font-semibold rounded-lg min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 ${
                isHomeActive ? 'bg-navy-50 text-navy-950' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Home className="w-4 h-4 text-gold-600 shrink-0" />
              <span>Home</span>
            </Link>

            <Link
              to="/alerts"
              aria-current={isAlertsActive ? 'page' : undefined}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2.5 text-sm font-semibold rounded-lg min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 ${
                isAlertsActive ? 'bg-navy-50 text-navy-950' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Radio className="w-4 h-4 text-gold-600 shrink-0" />
              <span>Civic Alerts</span>
            </Link>

            <Link
              to="/verify"
              aria-current={isVerifyActive ? 'page' : undefined}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2.5 text-sm font-semibold rounded-lg min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 ${
                isVerifyActive ? 'bg-navy-50 text-navy-950' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-gold-600 shrink-0" />
              <span>AI Fact Check</span>
            </Link>
          </div>

          {DROPDOWN_GROUPS.map((group) => (
            <div key={group.key} className="pt-2 border-t border-slate-100 space-y-1">
              <div className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {group.label}
              </div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = item.match ? item.match(pathname) : pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 pl-4 text-sm font-semibold rounded-lg min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 ${
                      active ? 'bg-navy-50 text-navy-950' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-4 h-4 text-gold-600 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}

          <div className="pt-2 border-t border-slate-100">
            <Link
              to="/contact"
              aria-current={isContactActive ? 'page' : undefined}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2.5 text-sm font-semibold rounded-lg min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 ${
                isContactActive ? 'bg-navy-50 text-navy-950' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Mail className="w-4 h-4 text-gold-600 shrink-0" />
              <span>Contact & Enquiries</span>
            </Link>
          </div>

          <div className="pt-3 border-t border-slate-200">
            {isAuthenticated ? (
              <div className="space-y-2">
                <Link
                  to={workspacePath}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center w-full px-4 py-2.5 min-h-[44px] text-sm font-bold bg-navy-900 text-white rounded-lg shadow-sm border-b-2 border-gold-500"
                >
                  Go to {workspaceLabel}
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-center px-4 py-2.5 min-h-[44px] text-sm font-semibold text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
                  >
                    Profile
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center justify-center w-full px-4 py-2.5 min-h-[44px] text-sm font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-lg"
                  >
                    Log Out
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center px-4 py-2.5 min-h-[44px] text-sm font-semibold text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center px-4 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-navy-900 rounded-lg border-b-2 border-gold-500 hover:bg-navy-950"
                >
                  Join
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
