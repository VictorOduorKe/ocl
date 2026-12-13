<?php

namespace App\Services;

use App\Models\User;

class PermissionService
{
    public const ROLES = [
        'ADMIN' => 'Admin',
        'MODERATOR' => 'Moderator',
        'ANALYST' => 'Analyst',
        'CITIZEN' => 'Citizen',
    ];

    public const PERMISSIONS = [
        // User & Staff Governance
        'USER_VIEW' => 'USER_VIEW',
        'USER_MANAGE' => 'USER_MANAGE',
        'ROLE_VIEW' => 'ROLE_VIEW',
        'ROLE_MANAGE' => 'ROLE_MANAGE',
        'STAFF_INVITE' => 'STAFF_INVITE',

        // Incidents & Moderation
        'REPORT_VIEW' => 'REPORT_VIEW',
        'REPORT_MODERATE' => 'REPORT_MODERATE',
        'SENSITIVE_CASE_VIEW' => 'SENSITIVE_CASE_VIEW',
        'SENSITIVE_CASE_MANAGE' => 'SENSITIVE_CASE_MANAGE',

        // Analytics & Civic Intelligence
        'ANALYTICS_VIEW' => 'ANALYTICS_VIEW',
        'ANALYTICS_EXPORT' => 'ANALYTICS_EXPORT',

        // Civic Participation & Petitions
        'PETITION_VIEW' => 'PETITION_VIEW',
        'PETITION_SIGN' => 'PETITION_SIGN',
        'PETITION_MODERATE' => 'PETITION_MODERATE',
        'HEARING_VIEW' => 'HEARING_VIEW',
        'HEARING_MANAGE' => 'HEARING_MANAGE',
        'FEEDBACK_SUBMIT' => 'FEEDBACK_SUBMIT',
        'FEEDBACK_MODERATE' => 'FEEDBACK_MODERATE',

        // County Liaison Scoped Operations
        'COUNTY_REPORT_VIEW' => 'COUNTY_REPORT_VIEW',
        'COUNTY_REPORT_MANAGE' => 'COUNTY_REPORT_MANAGE',
        'COUNTY_HEARING_MANAGE' => 'COUNTY_HEARING_MANAGE',
        'COUNTY_PETITION_VIEW' => 'COUNTY_PETITION_VIEW',
        'COUNTY_ACTIVITY_MANAGE' => 'COUNTY_ACTIVITY_MANAGE',

        // Platform Governance & Security Audit
        'AUDIT_VIEW' => 'AUDIT_VIEW',
        'AUDIT_EXPORT' => 'AUDIT_EXPORT',
        'CATEGORY_MANAGE' => 'CATEGORY_MANAGE',
        'API_KEY_MANAGE' => 'API_KEY_MANAGE',
        'WEBHOOK_MANAGE' => 'WEBHOOK_MANAGE',
        'SECURITY_POLICY_MANAGE' => 'SECURITY_POLICY_MANAGE',
        'SECURITY_MONITORING_VIEW' => 'SECURITY_MONITORING_VIEW',
        'SECURITY_MONITORING_MANAGE' => 'SECURITY_MONITORING_MANAGE',
        'VERIFICATION_MANAGE' => 'VERIFICATION_MANAGE',
        'ROADMAP_MANAGE' => 'ROADMAP_MANAGE',
        'ALERTS_MANAGE' => 'ALERTS_MANAGE',
    ];

    private const ROLE_PERMISSIONS_MAP = [
        'Admin' => [
            'USER_VIEW', 'USER_MANAGE', 'ROLE_VIEW', 'ROLE_MANAGE', 'STAFF_INVITE',
            'REPORT_VIEW', 'REPORT_MODERATE', 'SENSITIVE_CASE_VIEW', 'SENSITIVE_CASE_MANAGE',
            'ANALYTICS_VIEW', 'ANALYTICS_EXPORT',
            'PETITION_VIEW', 'PETITION_SIGN', 'PETITION_MODERATE',
            'HEARING_VIEW', 'HEARING_MANAGE', 'FEEDBACK_SUBMIT', 'FEEDBACK_MODERATE',
            'COUNTY_REPORT_VIEW', 'COUNTY_REPORT_MANAGE', 'COUNTY_HEARING_MANAGE',
            'COUNTY_PETITION_VIEW', 'COUNTY_ACTIVITY_MANAGE',
            'AUDIT_VIEW', 'AUDIT_EXPORT', 'CATEGORY_MANAGE', 'API_KEY_MANAGE',
            'WEBHOOK_MANAGE', 'SECURITY_POLICY_MANAGE', 'SECURITY_MONITORING_VIEW',
            'SECURITY_MONITORING_MANAGE', 'VERIFICATION_MANAGE', 'ROADMAP_MANAGE', 'ALERTS_MANAGE',
        ],
        'Moderator' => [
            'REPORT_VIEW', 'REPORT_MODERATE', 'SENSITIVE_CASE_VIEW', 'SENSITIVE_CASE_MANAGE',
            'PETITION_VIEW', 'PETITION_MODERATE', 'HEARING_VIEW', 'FEEDBACK_MODERATE',
            'ALERTS_MANAGE', 'VERIFICATION_MANAGE',
        ],
        'Analyst' => [
            'ANALYTICS_VIEW', 'ANALYTICS_EXPORT', 'REPORT_VIEW', 'PETITION_VIEW',
            'HEARING_VIEW', 'AUDIT_VIEW', 'USER_VIEW',
        ],
        'Citizen' => [
            'REPORT_VIEW', 'PETITION_VIEW', 'PETITION_SIGN', 'HEARING_VIEW', 'FEEDBACK_SUBMIT',
        ],
    ];

    public static function getPermissionsForUser(?User $user): array
    {
        if (! $user) {
            return [];
        }

        $perms = self::ROLE_PERMISSIONS_MAP[$user->role] ?? [];

        if ($user->is_county_liaison) {
            $perms = array_merge($perms, [
                'COUNTY_REPORT_VIEW',
                'COUNTY_REPORT_MANAGE',
                'COUNTY_HEARING_MANAGE',
                'COUNTY_PETITION_VIEW',
                'COUNTY_ACTIVITY_MANAGE',
                'HEARING_VIEW',
                'REPORT_VIEW',
            ]);
        }

        return array_values(array_unique($perms));
    }

    public static function hasPermission(?User $user, string $permission): bool
    {
        if (! $user) {
            return false;
        }

        if ($user->role === 'Admin') {
            return true;
        }

        return in_array($permission, self::getPermissionsForUser($user), true);
    }
}

