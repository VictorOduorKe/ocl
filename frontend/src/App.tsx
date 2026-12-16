import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import ProtectedRoute from './components/ProtectedRoute';

// Route Guards
import AdminRoute from './components/AdminRoute';
import ModeratorRoute from './components/ModeratorRoute';
import AnalystRoute from './components/AnalystRoute';
import CountyLiaisonRoute from './components/CountyLiaisonRoute';
import SeoManager from './seo/SeoManager';
import { SeoProvider } from './seo/SeoContext';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import CitizenLayout from './layouts/CitizenLayout';
import AdminLayout from './layouts/AdminLayout';
import ModeratorLayout from './layouts/ModeratorLayout';
import AnalystLayout from './layouts/AnalystLayout';
import CountyLiaisonLayout from './layouts/CountyLiaisonLayout';

// Public & Citizen Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import NewReportPage from './pages/NewReportPage';
import MyReportsPage from './pages/MyReportsPage';
import MyPetitionsPage from './pages/MyPetitionsPage';
import ReportDetailPage from './pages/ReportDetailPage';
import NotificationsPage from './pages/NotificationsPage';
import NotificationSettingsPage from './pages/NotificationSettingsPage';
import VerifyInformationPage from './pages/verification/VerifyInformationPage';
import VerificationHistoryPage from './pages/verification/VerificationHistoryPage';
import VerificationDetailPage from './pages/verification/VerificationDetailPage';
import AlertsFeedPage from './pages/alerts/AlertsFeedPage';
import AlertDetailPage from './pages/alerts/AlertDetailPage';
import AdminRoadmapPage from './pages/admin/AdminRoadmapPage';
import InsightsPage from './pages/InsightsPage';
import SourcesPage from './pages/SourcesPage';
import PetitionsPage from './pages/PetitionsPage';
import PetitionDetailPage from './pages/PetitionDetailPage';
import BudgetHearingsPage from './pages/BudgetHearingsPage';
import LegislativeFeedbackPage from './pages/LegislativeFeedbackPage';
import AuthSuccessPage from './pages/AuthSuccessPage';
import ThematicAreasPage from './pages/ThematicAreasPage';
import ProgrammesPage from './pages/ProgrammesPage';
import ContactPage from './pages/ContactPage';
import SubscriptionVerifyPage from './pages/SubscriptionVerifyPage';
import SubscriptionManagePage from './pages/SubscriptionManagePage';

// Article 4 Thematic Areas & Programmes
import ThematicAreaDetailPage from './pages/thematic/ThematicAreaDetailPage';
import ProgrammeDetailPage from './pages/programmes/ProgrammeDetailPage';

// Contact, Social Media & Subscriptions

// Admin Workspace Pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminHealthStatusPage from './pages/admin/AdminHealthStatusPage';
import AdminThematicAreasPage from './pages/admin/AdminThematicAreasPage';
import AdminProgrammesPage from './pages/admin/AdminProgrammesPage';
import AdminOrganisationSettingsPage from './pages/admin/AdminOrganisationSettingsPage';
import AdminSocialMediaPage from './pages/admin/AdminSocialMediaPage';
import AdminContactEnquiriesPage from './pages/admin/AdminContactEnquiriesPage';
import AdminSubscribersPage from './pages/admin/AdminSubscribersPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminRolesPage from './pages/admin/AdminRolesPage';
import AdminVerificationPage from './pages/admin/AdminVerificationPage';
import AdminAuditPage from './pages/admin/AdminAuditPage';
import AdminSecurityMonitoringPage from './pages/admin/AdminSecurityMonitoringPage';
import AdminGovernancePage from './pages/admin/AdminGovernancePage';
import AdminFocusAreasPage from './pages/admin/AdminFocusAreasPage';
import IncidentListPage from './pages/admin/IncidentListPage';
import IncidentDetailPage from './pages/admin/IncidentDetailPage';
import AdminAlertsPage from './pages/admin/AdminAlertsPage';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';
import AdminParticipationPage from './pages/admin/AdminParticipationPage';
import AdminSeoSettingsPage from './pages/admin/AdminSeoSettingsPage';

// Moderator Workspace Pages
import ModeratorDashboardPage from './pages/moderator/ModeratorDashboardPage';
import ModeratorQueuePage from './pages/moderator/ModeratorQueuePage';
import ModeratorReportsPage from './pages/moderator/ModeratorReportsPage';
import ModeratorPetitionsPage from './pages/moderator/ModeratorPetitionsPage';
import ModeratorLegislativePage from './pages/moderator/ModeratorLegislativePage';
import ModeratorSensitiveCasesPage from './pages/moderator/ModeratorSensitiveCasesPage';

// Analyst Workspace Pages
import AnalystDashboardPage from './pages/analyst/AnalystDashboardPage';
import AnalystReportsPage from './pages/analyst/AnalystReportsPage';
import AnalystTrendsPage from './pages/analyst/AnalystTrendsPage';
import AnalystGeographicPage from './pages/analyst/AnalystGeographicPage';
import AnalystInsightsPage from './pages/analyst/AnalystInsightsPage';
import AnalystExportsPage from './pages/analyst/AnalystExportsPage';

// County Liaison Workspace Pages
import CountyLiaisonDashboardPage from './pages/county/CountyLiaisonDashboardPage';
import CountyLiaisonReportsPage from './pages/county/CountyLiaisonReportsPage';
import CountyLiaisonPetitionsPage from './pages/county/CountyLiaisonPetitionsPage';
import CountyLiaisonHearingsPage from './pages/county/CountyLiaisonHearingsPage';
import CountyLiaisonActivitiesPage from './pages/county/CountyLiaisonActivitiesPage';

export function AppRoutes() {
  return (
    <Routes>
            {/* Standalone Focused Auth / Callback Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/auth-success" element={<AuthSuccessPage />} />

            {/* Public & Citizen Portal Routes with Shared Header & Footer Layout */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/health" element={<Navigate to="/admin/system-health" replace />} />
              <Route path="/insights" element={<InsightsPage />} />
              <Route path="/sources" element={<SourcesPage />} />

              {/* Public Participation Hub & Sub-routes */}
              <Route path="/participate" element={<Navigate to="/participate/petitions" replace />} />
              <Route path="/participate/petitions" element={<PetitionsPage />} />
              <Route path="/participate/petitions/:id" element={<PetitionDetailPage />} />
              <Route path="/participate/hearings" element={<BudgetHearingsPage />} />
              <Route path="/participate/legislative" element={<LegislativeFeedbackPage />} />

              {/* Backward-Compatible & Citizen Workspace Aliases */}
              <Route path="/petitions" element={<Navigate to="/participate/petitions" replace />} />
              <Route path="/petitions/:id" element={<PetitionDetailPage />} />
              <Route path="/hearings" element={<Navigate to="/participate/hearings" replace />} />
              <Route path="/legislative" element={<Navigate to="/participate/legislative" replace />} />
              <Route path="/citizen/petitions" element={<Navigate to="/participate/petitions" replace />} />
              <Route path="/citizen/hearings" element={<Navigate to="/participate/hearings" replace />} />
              <Route path="/citizen/legislative" element={<Navigate to="/participate/legislative" replace />} />

              {/* Civic Alerts Routes */}
              <Route path="/alerts" element={<AlertsFeedPage />} />
              <Route path="/alerts/:id" element={<AlertDetailPage />} />

              {/* AI Fact Checking Engine */}
              <Route path="/verify" element={<VerifyInformationPage />} />
              <Route path="/verify/history" element={<VerificationHistoryPage />} />
              <Route path="/verify/:id" element={<VerificationDetailPage />} />

              {/* Contact & Public Engagement */}
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/subscriptions/verify/:token" element={<SubscriptionVerifyPage />} />
              <Route path="/subscriptions/manage/:token" element={<SubscriptionManagePage />} />

              {/* Article 4 Thematic Areas & Programmes */}
              <Route path="/thematic-areas" element={<ThematicAreasPage />} />
              <Route path="/thematic-areas/:slug" element={<ThematicAreaDetailPage />} />
              <Route path="/programmes" element={<ProgrammesPage />} />
              <Route path="/programmes/:slug" element={<ProgrammeDetailPage />} />

            </Route>

            {/* Authenticated citizen workspace */}
            <Route element={<CitizenLayout />}>
              <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
              <Route path="/reports/new" element={<ProtectedRoute><NewReportPage /></ProtectedRoute>} />
              <Route path="/reports/my" element={<ProtectedRoute><MyReportsPage /></ProtectedRoute>} />
              <Route path="/reports/:reference" element={<ProtectedRoute><ReportDetailPage /></ProtectedRoute>} />
              <Route path="/my-petitions" element={<ProtectedRoute><MyPetitionsPage /></ProtectedRoute>} />
              <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
              <Route path="/settings/notifications" element={<ProtectedRoute><NotificationSettingsPage /></ProtectedRoute>} />
            </Route>

            {/* Admin Workspace Routes */}
            <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="dashboard" element={<AdminDashboardPage />} />
              <Route path="system-health" element={<AdminHealthStatusPage />} />
              <Route path="roadmap" element={<AdminRoadmapPage />} />
              <Route path="thematic-areas" element={<AdminThematicAreasPage />} />
              <Route path="programmes" element={<AdminProgrammesPage />} />
              <Route path="organisation" element={<AdminOrganisationSettingsPage />} />
              <Route path="social-media" element={<AdminSocialMediaPage />} />
              <Route path="enquiries" element={<AdminContactEnquiriesPage />} />
              <Route path="subscribers" element={<AdminSubscribersPage />} />
              <Route path="incidents" element={<IncidentListPage />} />
              <Route path="incidents/:reference" element={<IncidentDetailPage />} />
              <Route path="users" element={<AdminUsersPage />} />
              <Route path="roles" element={<AdminRolesPage />} />
              <Route path="alerts" element={<AdminAlertsPage />} />
              <Route path="verification" element={<AdminVerificationPage />} />
              <Route path="analytics" element={<AdminAnalyticsPage />} />
              <Route path="participation" element={<AdminParticipationPage />} />
              <Route path="seo" element={<AdminSeoSettingsPage />} />
              <Route path="audit" element={<AdminAuditPage />} />
              <Route path="security" element={<AdminSecurityMonitoringPage />} />
              <Route path="security-monitoring" element={<AdminSecurityMonitoringPage />} />
              <Route path="governance" element={<AdminGovernancePage />} />
              <Route path="thematic-areas" element={<AdminThematicAreasPage />} />
              <Route path="focus-areas" element={<AdminFocusAreasPage />} />
              <Route path="programmes" element={<AdminProgrammesPage />} />
              <Route path="organisation/settings" element={<AdminOrganisationSettingsPage />} />
              <Route path="social-media" element={<AdminSocialMediaPage />} />
              <Route path="enquiries" element={<AdminContactEnquiriesPage />} />
              <Route path="contact-enquiries" element={<AdminContactEnquiriesPage />} />
              <Route path="subscribers" element={<AdminSubscribersPage />} />
            </Route>

            {/* Moderator Workspace Routes */}
            <Route path="/moderator" element={<ModeratorRoute><ModeratorLayout /></ModeratorRoute>}>
              <Route index element={<ModeratorDashboardPage />} />
              <Route path="queue" element={<ModeratorQueuePage />} />
              <Route path="reports" element={<ModeratorReportsPage />} />
              <Route path="reports/:reference" element={<IncidentDetailPage />} />
              <Route path="petitions" element={<ModeratorPetitionsPage />} />
              <Route path="legislative" element={<ModeratorLegislativePage />} />
              <Route path="sensitive-cases" element={<ModeratorSensitiveCasesPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            {/* Analyst Workspace Routes */}
            <Route path="/analyst" element={<AnalystRoute><AnalystLayout /></AnalystRoute>}>
              <Route index element={<AnalystDashboardPage />} />
              <Route path="reports" element={<AnalystReportsPage />} />
              <Route path="trends" element={<AnalystTrendsPage />} />
              <Route path="geographic" element={<AnalystGeographicPage />} />
              <Route path="insights" element={<AnalystInsightsPage />} />
              <Route path="exports" element={<AnalystExportsPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            {/* County Liaison Workspace Routes */}
            <Route path="/county-liaison" element={<CountyLiaisonRoute><CountyLiaisonLayout /></CountyLiaisonRoute>}>
              <Route index element={<CountyLiaisonDashboardPage />} />
              <Route path="reports" element={<CountyLiaisonReportsPage />} />
              <Route path="petitions" element={<CountyLiaisonPetitionsPage />} />
              <Route path="hearings" element={<CountyLiaisonHearingsPage />} />
              <Route path="activities" element={<CountyLiaisonActivitiesPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AuthProvider>
        <NotificationProvider>
          <SeoProvider>
            <SeoManager />
            <AppRoutes />
          </SeoProvider>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
