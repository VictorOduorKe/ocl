<?php

namespace App\Services;

use App\Models\AuditEvent;
use App\Models\User;
use Illuminate\Support\Str;

class AuditService
{
    public static function record(array $data): AuditEvent
    {
        $actor = isset($data['actor_id']) ? User::find($data['actor_id']) : null;
        return self::logEvent(
            action: $data['action'] ?? 'UNKNOWN',
            resourceType: $data['resource_type'] ?? 'SYSTEM',
            resourceId: $data['resource_id'] ?? null,
            actor: $actor,
            outcome: $data['outcome'] ?? 'SUCCESS',
            severity: $data['severity'] ?? 'INFO',
            metadata: $data['metadata'] ?? null,
            ipAddress: $data['ip_address'] ?? null,
            userAgent: $data['user_agent'] ?? null
        );
    }

    public static function logEvent(
        string $action,
        string $resourceType,
        ?string $resourceId = null,
        ?User $actor = null,
        string $outcome = 'SUCCESS',
        string $severity = 'INFO',
        ?array $metadata = null,
        ?string $ipAddress = null,
        ?string $userAgent = null
    ): AuditEvent {
        $eventId = Str::uuid()->toString();
        $previousEvent = AuditEvent::orderBy('id', 'desc')->first();
        $previousHash = $previousEvent?->event_hash ?? str_repeat('0', 64);

        $payloadToHash = implode('|', [
            $previousHash,
            $eventId,
            $actor?->id ?? 'system',
            $action,
            $resourceType,
            $resourceId ?? 'none',
            $outcome,
            json_encode($metadata ?? []),
        ]);

        $eventHash = hash('sha256', $payloadToHash);

        return AuditEvent::create([
            'event_id' => $eventId,
            'actor_id' => $actor?->id,
            'actor_email' => $actor?->email,
            'actor_role' => $actor?->role,
            'action' => $action,
            'resource_type' => $resourceType,
            'resource_id' => $resourceId,
            'outcome' => $outcome,
            'severity' => $severity,
            'ip_address' => $ipAddress,
            'user_agent' => $userAgent,
            'request_id' => Str::random(16),
            'metadata' => $metadata,
            'previous_hash' => $previousHash,
            'event_hash' => $eventHash,
        ]);
    }

    public static function verifyChainIntegrity(): array
    {
        $events = AuditEvent::orderBy('id', 'asc')->get();
        $total = $events->count();
        $valid = 0;
        $invalid = 0;
        $brokenAt = null;

        $expectedPrevious = str_repeat('0', 64);

        foreach ($events as $event) {
            if ($event->previous_hash !== $expectedPrevious) {
                $brokenAt = $event->id;
                $invalid++;
                break;
            }

            $payloadToHash = implode('|', [
                $event->previous_hash,
                $event->event_id,
                $event->actor_id ?? 'system',
                $event->action,
                $event->resource_type,
                $event->resource_id ?? 'none',
                $event->outcome,
                json_encode($event->metadata ?? []),
            ]);

            $calculatedHash = hash('sha256', $payloadToHash);

            if ($calculatedHash !== $event->event_hash) {
                $brokenAt = $event->id;
                $invalid++;
                break;
            }

            $expectedPrevious = $event->event_hash;
            $valid++;
        }

        return [
            'is_valid' => $invalid === 0,
            'isValid' => $invalid === 0,
            'isChainValid' => $invalid === 0,
            'verified' => $invalid === 0,
            'total_events' => $total,
            'totalEvents' => $total,
            'totalBlocksVerified' => $valid,
            'verified_events' => $valid,
            'totalEventsVerified' => $valid,
            'checkedEvents' => $valid,
            'broken_at_id' => $brokenAt,
            'latestHash' => $events->last()?->event_hash,
            'lastVerifiedHash' => $events->last()?->event_hash,
        ];
    }
}

