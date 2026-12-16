<?php

use App\Http\Controllers\Api\Admin\AdminContactController;
use App\Http\Controllers\Api\Admin\AdminSubscriberController;
use App\Http\Controllers\Api\Admin\AlertController as AdminAlertController;
use App\Http\Controllers\Api\Admin\AuditController as AdminAuditController;
use App\Http\Controllers\Api\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Api\Admin\FocusAreaController as AdminFocusAreaController;
use App\Http\Controllers\Api\Admin\GovernanceController as AdminGovernanceController;
use App\Http\Controllers\Api\Admin\IncidentController as AdminIncidentController;
use App\Http\Controllers\Api\Admin\MilestoneController as AdminMilestoneController;
use App\Http\Controllers\Api\Admin\ProgrammeController as AdminProgrammeController;
use App\Http\Controllers\Api\Admin\SecurityMonitoringController as AdminSecurityMonitoringController;
use App\Http\Controllers\Api\Admin\ThematicAreaController as AdminThematicAreaController;
use App\Http\Controllers\Api\Admin\UserManagementController as AdminUserManagementController;
use App\Http\Controllers\Api\AlertController;
use App\Http\Controllers\Api\AnalyticsController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CitizenController;
use App\Http\Controllers\Api\ContactController;
use App\Http\Controllers\Api\CountyLiaisonController;
use App\Http\Controllers\Api\FocusAreaController;
use App\Http\Controllers\Api\HealthController;
use App\Http\Controllers\Api\ModeratorController;
use App\Http\Controllers\Api\AnalystController;
use App\Http\Controllers\Api\NewsletterSubscriptionController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\ParticipationController;
use App\Http\Controllers\Api\ProgrammeController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\SeoController;
use App\Http\Controllers\Api\SubscriptionController;
use App\Http\Controllers\Api\ThematicAreaController;
use App\Http\Controllers\Api\TrustController;
use App\Http\Controllers\Api\VerificationController;
use App\Http\Controllers\Api\OrganisationController;
use App\Http\Controllers\Api\EmailSubscriptionController;
use App\Http\Controllers\Api\Admin\ThematicAreaAdminController;
use App\Http\Controllers\Api\Admin\FocusAreaAdminController;
use App\Http\Controllers\Api\Admin\ProgrammeAdminController;
use App\Http\Controllers\Api\Admin\OrganisationAdminController;
use App\Http\Controllers\Api\Admin\SocialMediaAdminController;
use App\Http\Controllers\Api\Admin\ContactEnquiryAdminController;
use App\Http\Controllers\Api\Admin\SubscriberAdminController;
use Illuminate\Support\Facades\Route;

// 1. Health & Diagnostics
Route::get('/health', [HealthController::class, 'check'])
    ->middleware(['auth:sanctum', 'role:Admin']);
Route::get('/seo/public', [SeoController::class, 'publicConfig']);

// 1.1 Article 4 Thematic Areas, Focus Areas & Programmes (Public)
Route::get('/thematic-areas', [ThematicAreaController::class, 'index']);
Route::get('/thematic-areas/{identifier}', [ThematicAreaController::class, 'show']);
Route::get('/thematic-areas/{identifier}/focus-areas', [ThematicAreaController::class, 'focusAreas']);
Route::get('/focus-areas', [FocusAreaController::class, 'index']);
Route::get('/focus-areas/{identifier}', [FocusAreaController::class, 'show']);
Route::get('/programmes', [ProgrammeController::class, 'index']);
Route::get('/programmes/{identifier}', [ProgrammeController::class, 'show']);

// 1.2 Organisation Contact, Social Media & Public Enquiries
Route::get('/organisation/contact', [ContactController::class, 'getContactInfo']);
Route::get('/organisation/social-media', [ContactController::class, 'getSocialMedia']);
Route::post('/contact/enquiries', [ContactController::class, 'submitEnquiry'])->middleware('throttle:15,1');

// 1.3 Public Email Subscriptions & Verification (Double Opt-In)
Route::get('/subscriptions/categories', [NewsletterSubscriptionController::class, 'getCategories']);
Route::get('/subscriptions/verify', [EmailSubscriptionController::class, 'verify']);
Route::get('/subscriptions/preferences', [EmailSubscriptionController::class, 'getPreferences']);
Route::post('/subscriptions/preferences', [EmailSubscriptionController::class, 'updatePreferences']);
Route::post('/subscriptions/unsubscribe', [EmailSubscriptionController::class, 'unsubscribe']);
Route::post('/subscriptions/subscribe', [NewsletterSubscriptionController::class, 'subscribe'])->middleware('throttle:15,1');
Route::get('/subscriptions/verify/{token}', [NewsletterSubscriptionController::class, 'verify']);
Route::get('/subscriptions/manage/{token}', [NewsletterSubscriptionController::class, 'getPreferences']);
Route::put('/subscriptions/manage/{token}', [NewsletterSubscriptionController::class, 'updatePreferences']);
Route::post('/subscriptions/update-preferences/{token}', [NewsletterSubscriptionController::class, 'updatePreferences']);
Route::post('/subscriptions/unsubscribe/{token}', [NewsletterSubscriptionController::class, 'unsubscribe']);

// 2. Authentication & Identity
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::get('/csrf-token', [AuthController::class, 'csrfToken']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::get('/me', [AuthController::class, 'me']);
    });
});

// 3. Public & Citizen Reports
Route::get('/reports/categories', [ReportController::class, 'categories']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/reports', [ReportController::class, 'store']);
    Route::get('/reports/my', [ReportController::class, 'index']);
    Route::get('/reports/stats/me', [ReportController::class, 'stats']);
    Route::get('/reports/my/summary', [ReportController::class, 'summary']);
    Route::get('/reports/my/{reference}', [ReportController::class, 'show']);
    Route::get('/reports/my/{reference}/attachments/{attachmentId}', [ReportController::class, 'downloadAttachment']);
});

// 4. Public Alerts
Route::get('/alerts', [AlertController::class, 'index']);
Route::get('/alerts/{id}', [AlertController::class, 'show']);
Route::middleware('auth:sanctum')->post('/alerts/community', [AlertController::class, 'storeCommunity']);
Route::middleware('auth:sanctum')->post('/alerts/advisories', [AlertController::class, 'storeCommunity']);
Route::middleware('auth:sanctum')->post('/alerts/community-advisories', [AlertController::class, 'storeCommunity']);

// 5. AI Information Verification
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/verifications', [VerificationController::class, 'store']);
    Route::post('/verifications/verify', [VerificationController::class, 'store']);
    Route::get('/verifications', [VerificationController::class, 'index']);
    Route::get('/verifications/history', [VerificationController::class, 'index']);
    Route::get('/verifications/{id}', [VerificationController::class, 'show'])->whereNumber('id');
});

// 6. In-App Notifications & Subscriptions
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::get('/notifications/unread-count', [NotificationController::class, 'unreadCount']);
    Route::patch('/notifications/{id}/read', [NotificationController::class, 'markRead']);
    Route::patch('/notifications/read-all', [NotificationController::class, 'markAllRead']);
    Route::get('/notifications/preferences', [NotificationController::class, 'getPreferences']);
    Route::put('/notifications/preferences', [NotificationController::class, 'updatePreferences']);
    Route::get('/notification-preferences/preferences', [NotificationController::class, 'getPreferences']);
    Route::put('/notification-preferences/preferences', [NotificationController::class, 'updatePreferences']);

    Route::get('/alert-subscriptions', [SubscriptionController::class, 'index']);
    Route::post('/alert-subscriptions', [SubscriptionController::class, 'store']);
    Route::put('/alert-subscriptions/{id}', [SubscriptionController::class, 'update']);
    Route::delete('/alert-subscriptions/{id}', [SubscriptionController::class, 'destroy']);
    Route::post('/alert-subscriptions/unsubscribe', [SubscriptionController::class, 'unsubscribe']);
});

// 7. Trust Layer & Canonical Sources
Route::get('/trust/sources', [TrustController::class, 'sources']);
Route::get('/trust/sources/{id}', [TrustController::class, 'showSource']);
Route::get('/trust/verify/{entityType}/{entityId}', [TrustController::class, 'verifyDossier']);
Route::get('/trust/verify/{entityType}/{entityId}/history', [TrustController::class, 'verifyHistory']);
Route::get('/trust/verify/{entityType}/{entityId}/references', [TrustController::class, 'references']);

Route::middleware(['auth:sanctum', 'role:Admin,Moderator,Analyst'])->group(function () {
    Route::get('/trust/admin/queue', [TrustController::class, 'queue']);
    Route::get('/trust/admin/stats', [TrustController::class, 'stats']);
});

Route::middleware(['auth:sanctum', 'role:Admin,Moderator'])->group(function () {
    Route::post('/trust/sources', [TrustController::class, 'storeSource']);
    Route::put('/trust/sources/{id}', [TrustController::class, 'updateSource']);
    Route::post('/trust/verify/{entityType}/{entityId}', [TrustController::class, 'executeVerificationAction']);
    Route::post('/trust/verify/{entityType}/{entityId}/references', [TrustController::class, 'addReference']);
});

// 8. Civic Participation & Petitions
Route::get('/participation/petitions', [ParticipationController::class, 'petitions']);
Route::get('/participation/petitions/{id}', [ParticipationController::class, 'showPetition']);
Route::get('/participation/petitions/{id}/signatures', [ParticipationController::class, 'signatures']);
Route::get('/participation/hearings', [ParticipationController::class, 'hearings']);
Route::get('/participation/hearings/{id}', [ParticipationController::class, 'showHearing']);
Route::get('/participation/legislative-items', [ParticipationController::class, 'legislativeItems']);
Route::get('/participation/legislative-items/{id}', [ParticipationController::class, 'showLegislativeItem']);
Route::get('/participation/legislative-items/{id}/feedback', [ParticipationController::class, 'feedback']);
Route::get('/participation/legislation', [ParticipationController::class, 'legislativeItems']);
Route::get('/participation/legislation/{id}', [ParticipationController::class, 'showLegislativeItem']);
Route::get('/participation/legislation/{id}/feedback', [ParticipationController::class, 'feedback']);
Route::get('/participation/stats', [ParticipationController::class, 'stats']);
Route::get('/participation/audits', [ParticipationController::class, 'audits']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/participation/my-petitions', [ParticipationController::class, 'myPetitions']);
    Route::post('/participation/petitions', [ParticipationController::class, 'storePetition']);
    Route::patch('/participation/petitions/{id}', [ParticipationController::class, 'updatePetition']);
    Route::post('/participation/petitions/{id}/sign', [ParticipationController::class, 'signPetition']);
    Route::delete('/participation/petitions/{id}/sign', [ParticipationController::class, 'withdrawSignature']);
    Route::post('/participation/petitions/{id}/withdraw', [ParticipationController::class, 'withdrawSignature']);
    Route::post('/participation/legislative-items/{id}/feedback', [ParticipationController::class, 'submitFeedback']);
    Route::post('/participation/legislation/{id}/feedback', [ParticipationController::class, 'submitFeedback']);

    Route::middleware('role:Admin,Moderator')->group(function () {
        Route::post('/participation/petitions/{id}/moderate', [ParticipationController::class, 'moderatePetition']);
        Route::patch('/participation/feedback/{id}/moderate', [ParticipationController::class, 'moderateFeedback']);
        Route::post('/participation/legislative-items', [ParticipationController::class, 'storeLegislativeItem']);
        Route::post('/participation/legislation', [ParticipationController::class, 'storeLegislativeItem']);
    });

    Route::middleware('role:Admin,Moderator,CountyLiaison')->group(function () {
        Route::post('/participation/hearings', [ParticipationController::class, 'storeHearing']);
        Route::patch('/participation/hearings/{id}', [ParticipationController::class, 'updateHearing']);
        Route::post('/participation/hearings/{id}/cancel', [ParticipationController::class, 'cancelHearing']);
    });
});

// 9. Public & Admin Analytics
Route::prefix('analytics')->group(function () {
    Route::get('/overview', [AnalyticsController::class, 'overview']);
    Route::get('/reports', [AnalyticsController::class, 'reports']);
    Route::get('/reports/categories', [AnalyticsController::class, 'categories']);
    Route::get('/reports/status', [AnalyticsController::class, 'status']);
    Route::get('/reports/geography', [AnalyticsController::class, 'geography']);
    Route::get('/alerts', [AnalyticsController::class, 'alerts']);
    Route::get('/trends', [AnalyticsController::class, 'trends']);

    Route::middleware(['auth:sanctum', 'role:Admin,Analyst'])->group(function () {
        Route::get('/admin/overview', [AnalyticsController::class, 'adminOverview']);
        Route::get('/admin/reports', [AnalyticsController::class, 'adminReports']);
    });
});

// 10. Article 4: Thematic Areas & Programmes
Route::get('/programmes', [ProgrammeController::class, 'index']);
Route::get('/programmes/{identifier}', [ProgrammeController::class, 'show']);

// 12. Organisation Details, Social Media, Contact & Email Subscriptions
Route::get('/organisation/details', [OrganisationController::class, 'getDetails']);
Route::get('/social-links', [OrganisationController::class, 'getSocialLinks']);

Route::get('/contact/categories', [ContactController::class, 'getCategories']);
Route::post('/contact/submit', [ContactController::class, 'submit']);

Route::get('/subscriptions/categories', [EmailSubscriptionController::class, 'getCategories']);

// 13. Administrative Workspaces (/admin/*)
Route::prefix('admin')->middleware(['auth:sanctum', 'role:Admin,Moderator,Analyst'])->group(function () {
    Route::get('/dashboard/summary', [AdminDashboardController::class, 'summary']);

    // Contact Enquiries
    Route::get('/contact-enquiries', [ContactEnquiryAdminController::class, 'index']);
    Route::get('/contact-enquiries/{id}', [ContactEnquiryAdminController::class, 'show']);
    Route::patch('/contact-enquiries/{id}/status', [ContactEnquiryAdminController::class, 'updateStatus']);
    Route::delete('/contact-enquiries/{id}', [ContactEnquiryAdminController::class, 'destroy']);

    // Email Subscribers
    Route::get('/subscribers', [SubscriberAdminController::class, 'index']);
    Route::patch('/subscribers/{id}/status', [SubscriberAdminController::class, 'updateStatus']);
    Route::get('/subscribers/export', [SubscriberAdminController::class, 'export']);
    Route::delete('/subscribers/{id}', [SubscriberAdminController::class, 'destroy']);
    Route::get('/subscribers/categories', [SubscriberAdminController::class, 'categories']);

    // Article 4 Programmes
    Route::get('/programmes', [ProgrammeAdminController::class, 'index']);
    Route::get('/programmes/{id}', [ProgrammeAdminController::class, 'show']);
    Route::middleware('role:Admin')->group(function () {
        Route::post('/programmes', [ProgrammeAdminController::class, 'store']);
        Route::put('/programmes/{id}', [ProgrammeAdminController::class, 'update']);
        Route::patch('/programmes/{id}/status', [ProgrammeAdminController::class, 'updateStatus']);
        Route::delete('/programmes/{id}', [ProgrammeAdminController::class, 'destroy']);
    });

    // Thematic Areas & Focus Areas (Read)
    Route::get('/thematic-areas', [ThematicAreaAdminController::class, 'index']);
    Route::get('/thematic-areas/{id}', [ThematicAreaAdminController::class, 'show']);
    Route::get('/focus-areas', [FocusAreaAdminController::class, 'index']);
    Route::get('/focus-areas/{id}', [FocusAreaAdminController::class, 'show']);

    // Incidents
    Route::get('/incidents', [AdminIncidentController::class, 'index']);
    Route::get('/incidents/assignees', [AdminIncidentController::class, 'assignees']);
    Route::get('/incidents/{reference}', [AdminIncidentController::class, 'show']);
    Route::patch('/incidents/{reference}/status', [AdminIncidentController::class, 'updateStatus']);
    Route::post('/incidents/{reference}/assign', [AdminIncidentController::class, 'assign']);
    Route::post('/incidents/{reference}/unassign', [AdminIncidentController::class, 'unassign']);
    Route::post('/incidents/{reference}/internal-notes', [AdminIncidentController::class, 'addInternalNote']);
    Route::post('/incidents/{reference}/updates', [AdminIncidentController::class, 'addUpdate'])
        ->middleware('throttle:30,1');
    Route::post('/incidents/{reference}/referrals', [AdminIncidentController::class, 'createReferral']);
    Route::patch('/incidents/{reference}/referrals/{id}', [AdminIncidentController::class, 'updateReferral']);
    Route::get('/incidents/{reference}/attachments/{attachmentId}', [AdminIncidentController::class, 'downloadAttachment']);

    // Alerts
    Route::get('/alerts/summary', [AdminAlertController::class, 'summary']);
    Route::get('/alerts', [AdminAlertController::class, 'index']);
    Route::get('/alerts/{id}', [AdminAlertController::class, 'show']);

    Route::middleware('role:Admin,Moderator')->group(function () {
        Route::post('/alerts', [AdminAlertController::class, 'store']);
        Route::put('/alerts/{id}', [AdminAlertController::class, 'update']);
        Route::post('/alerts/{id}/verify', [AdminAlertController::class, 'verify']);
        Route::post('/alerts/{id}/publish', [AdminAlertController::class, 'publish']);
        Route::post('/alerts/{id}/archive', [AdminAlertController::class, 'archive']);
    });

    // Milestones
    Route::get('/milestones', [AdminMilestoneController::class, 'index']);
    Route::get('/milestones/{id}', [AdminMilestoneController::class, 'show']);
    Route::post('/milestones/{id}/approve', [AdminMilestoneController::class, 'approve']);
    Route::post('/milestones/{id}/reject', [AdminMilestoneController::class, 'reject']);
    Route::post('/milestones/{id}/regression', [AdminMilestoneController::class, 'reportRegression']);
    Route::put('/milestones/{id}', [AdminMilestoneController::class, 'update']);

    // Strictly Admin Role Only
    Route::middleware('role:Admin')->group(function () {
        Route::post('/milestones', [AdminMilestoneController::class, 'store']);

        // Users
        Route::get('/users', [AdminUserManagementController::class, 'index']);
        Route::get('/users/stats', [AdminUserManagementController::class, 'stats']);
        Route::get('/users/audits', [AdminUserManagementController::class, 'globalAudits']);
        Route::get('/users/{id}', [AdminUserManagementController::class, 'show']);
        Route::patch('/users/{id}/role', [AdminUserManagementController::class, 'updateRole']);
        Route::post('/users/{id}/suspend', [AdminUserManagementController::class, 'suspend']);
        Route::post('/users/{id}/reactivate', [AdminUserManagementController::class, 'reactivate']);
        Route::patch('/users/{id}/liaison', [AdminUserManagementController::class, 'updateLiaison']);
        Route::patch('/users/{id}/identity', [AdminUserManagementController::class, 'updateIdentity']);
        Route::post('/users/invite', [AdminUserManagementController::class, 'inviteStaff']);
        Route::get('/users/{id}/audits', [AdminUserManagementController::class, 'audits']);

        // Auditing
        Route::get('/audit', [AdminAuditController::class, 'index']);
        Route::get('/audit/integrity', [AdminAuditController::class, 'verifyIntegrity']);
        Route::post('/audit/export', [AdminAuditController::class, 'export']);
        Route::get('/audit/{id}', [AdminAuditController::class, 'show']);

        // Security Events
        Route::get('/security-events', [AdminSecurityMonitoringController::class, 'index']);
        Route::get('/security-events/stats', [AdminSecurityMonitoringController::class, 'stats']);
        Route::get('/security-events/{id}', [AdminSecurityMonitoringController::class, 'show']);
        Route::patch('/security-events/{id}/status', [AdminSecurityMonitoringController::class, 'updateStatus']);

        // Governance
        Route::get('/categories', [AdminGovernanceController::class, 'categories']);
        Route::post('/categories', [AdminGovernanceController::class, 'storeCategory']);
        Route::put('/categories/{id}', [AdminGovernanceController::class, 'updateCategory']);
        Route::post('/categories/{id}/archive', [AdminGovernanceController::class, 'archiveCategory']);

        Route::get('/api-keys', [AdminGovernanceController::class, 'apiKeys']);
        Route::post('/api-keys', [AdminGovernanceController::class, 'storeApiKey']);
        Route::post('/api-keys/{id}/rotate', [AdminGovernanceController::class, 'rotateApiKey']);
        Route::post('/api-keys/{id}/revoke', [AdminGovernanceController::class, 'revokeApiKey']);

        Route::get('/webhooks', [AdminGovernanceController::class, 'webhooks']);
        Route::post('/webhooks', [AdminGovernanceController::class, 'storeWebhook']);
        Route::put('/webhooks/{id}', [AdminGovernanceController::class, 'updateWebhook']);
        Route::delete('/webhooks/{id}', [AdminGovernanceController::class, 'deleteWebhook']);
        Route::post('/webhooks/{id}/test', [AdminGovernanceController::class, 'testWebhook']);
        Route::get('/webhooks/{id}/deliveries', [AdminGovernanceController::class, 'webhookDeliveries']);

        Route::get('/security-policies', [AdminGovernanceController::class, 'securityPolicies']);
        Route::put('/security-policies', [AdminGovernanceController::class, 'updateSecurityPolicies']);
        Route::get('/security-policies/history', [AdminGovernanceController::class, 'policyHistory']);

        // Article 4 Thematic Areas Management
        Route::get('/thematic-areas', [AdminThematicAreaController::class, 'index']);
        Route::post('/thematic-areas', [AdminThematicAreaController::class, 'store']);
        Route::get('/thematic-areas/{id}', [AdminThematicAreaController::class, 'show']);
        Route::put('/thematic-areas/{id}', [AdminThematicAreaController::class, 'update']);
        Route::delete('/thematic-areas/{id}', [AdminThematicAreaController::class, 'destroy']);
        Route::patch('/thematic-areas/{id}/toggle-status', [AdminThematicAreaController::class, 'toggleStatus']);

        // Article 4 Focus Areas Management
        Route::get('/focus-areas', [AdminFocusAreaController::class, 'index']);
        Route::post('/focus-areas', [AdminFocusAreaController::class, 'store']);
        Route::get('/focus-areas/{id}', [AdminFocusAreaController::class, 'show']);
        Route::put('/focus-areas/{id}', [AdminFocusAreaController::class, 'update']);
        Route::delete('/focus-areas/{id}', [AdminFocusAreaController::class, 'destroy']);
        Route::patch('/focus-areas/{id}/toggle-status', [AdminFocusAreaController::class, 'toggleStatus']);

        // Article 4 Programmes Management
        Route::get('/programmes', [AdminProgrammeController::class, 'index']);
        Route::post('/programmes', [AdminProgrammeController::class, 'store']);
        Route::get('/programmes/{id}', [AdminProgrammeController::class, 'show']);
        Route::put('/programmes/{id}', [AdminProgrammeController::class, 'update']);
        Route::delete('/programmes/{id}', [AdminProgrammeController::class, 'destroy']);
        Route::patch('/programmes/{id}/toggle-status', [AdminProgrammeController::class, 'toggleStatus']);

        // Organisation Contact Information & Settings
        Route::get('/organisation/settings', [AdminContactController::class, 'getSettings']);
        Route::put('/organisation/settings', [AdminContactController::class, 'updateSettings']);
        Route::get('/organisation-details', [OrganisationAdminController::class, 'getDetails']);
        Route::put('/organisation-details', [OrganisationAdminController::class, 'updateDetails']);

        // Search and answer engine discoverability settings
        Route::get('/seo/settings', [SeoController::class, 'adminSettings']);
        Route::put('/seo/settings', [SeoController::class, 'updateSettings']);
        Route::put('/seo/pages/{pageKey}', [SeoController::class, 'updatePage']);

        // Social Media Accounts Management
        Route::get('/social-media', [AdminContactController::class, 'getSocialAccounts']);
        Route::post('/social-media', [AdminContactController::class, 'storeSocialAccount']);
        Route::put('/social-media/{id}', [AdminContactController::class, 'updateSocialAccount']);
        Route::patch('/social-media/{id}/toggle-status', [AdminContactController::class, 'toggleSocialAccountStatus']);
        Route::delete('/social-media/{id}', [AdminContactController::class, 'deleteSocialAccount']);
        Route::get('/social-links', [SocialMediaAdminController::class, 'index']);
        Route::post('/social-links', [SocialMediaAdminController::class, 'store']);
        Route::put('/social-links/{id}', [SocialMediaAdminController::class, 'update']);
        Route::patch('/social-links/{id}/toggle-status', [SocialMediaAdminController::class, 'toggleStatus']);
        Route::delete('/social-links/{id}', [SocialMediaAdminController::class, 'destroy']);

        // Contact Enquiries Management
        Route::get('/contact-enquiries', [AdminContactController::class, 'getEnquiries']);
        Route::get('/contact-enquiries/{id}', [AdminContactController::class, 'getEnquiry']);
        Route::patch('/contact-enquiries/{id}/status', [AdminContactController::class, 'updateEnquiryStatus']);
        Route::delete('/contact-enquiries/{id}', [AdminContactController::class, 'deleteEnquiry']);

        // Email Subscriber Management
        Route::get('/subscribers', [AdminSubscriberController::class, 'getSubscribers']);
        Route::patch('/subscribers/{id}/status', [AdminSubscriberController::class, 'updateSubscriberStatus']);
        Route::delete('/subscribers/{id}', [AdminSubscriberController::class, 'deleteSubscriber']);
        Route::post('/subscribers/export', [AdminSubscriberController::class, 'exportSubscribers']);

        // Subscription Categories Management
        Route::get('/subscription-categories', [AdminSubscriberController::class, 'getCategories']);
        Route::post('/subscription-categories', [AdminSubscriberController::class, 'storeCategory']);
        Route::put('/subscription-categories/{id}', [AdminSubscriberController::class, 'updateCategory']);
        Route::patch('/subscription-categories/{id}/toggle-status', [AdminSubscriberController::class, 'toggleCategoryStatus']);
    });
});

// 12. Workspace Shortcut Endpoints
Route::middleware(['auth:sanctum', 'role:Moderator,Admin'])->prefix('moderator')->group(function () {
    Route::get('/dashboard', [ModeratorController::class, 'dashboard']);
    Route::get('/queue', [ModeratorController::class, 'queue']);
    Route::get('/reports', [ModeratorController::class, 'reports']);
    Route::get('/sensitive-cases', [ModeratorController::class, 'sensitiveCases']);
    Route::get('/petitions', [ModeratorController::class, 'petitions']);
    Route::get('/legislative', [ModeratorController::class, 'legislative']);
     Route::get('/legislative-items', [ModeratorController::class, 'legislativeItems']);
});

Route::middleware(['auth:sanctum', 'role:Analyst,Admin'])->prefix('analyst')->group(function () {
    Route::get('/dashboard', [AnalystController::class, 'dashboard']);
    Route::get('/insights', [AnalystController::class, 'insights']);
    Route::get('/reports', [AnalystController::class, 'reports']);
    Route::get('/trends', [AnalystController::class, 'trends']);
    Route::get('/geographic', [AnalystController::class, 'geographic']);
    Route::post('/exports', [AnalystController::class, 'exports']);
});

Route::middleware(['auth:sanctum', 'role:CountyLiaison,Admin'])->prefix('county-liaison')->group(function () {
    Route::get('/dashboard', [CountyLiaisonController::class, 'dashboard']);
    Route::get('/reports', [CountyLiaisonController::class, 'reports']);
    Route::get('/hearings', [CountyLiaisonController::class, 'hearings']);
    Route::get('/petitions', [CountyLiaisonController::class, 'petitions']);
    Route::get('/activities', [CountyLiaisonController::class, 'activities']);
});

Route::middleware('auth:sanctum')->prefix('citizen')->group(function () {
    Route::get('/dashboard', [CitizenController::class, 'dashboard']);
});
