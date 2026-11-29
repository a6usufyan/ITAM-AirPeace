<?php

namespace App\Services;

use App\Models\ActivityLog;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;

/**
 * ActivityLogger centralizes the creation of audit trail records in the
 * `activity_logs` table so that key ITAM actions (asset changes, assignments,
 * returns, maintenance updates, and account administration) are consistently
 * recorded for accountability.
 */
class ActivityLogger
{
    /**
     * Record an activity log entry for the currently authenticated user.
     *
     * @param  string       $action       Short identifier for the action (e.g. 'asset.created', 'asset.assigned').
     * @param  string|null  $description  Human-readable summary of what occurred.
     * @param  Model|null   $entity       Optional Eloquent model instance affected by the action.
     * @param  int|null     $userId       Optional explicit user ID (defaults to the authenticated user).
     * @return ActivityLog
     */
    public static function log(
        string $action,
        ?string $description = null,
        ?Model $entity = null,
        ?int $userId = null
    ): ActivityLog {
        return ActivityLog::create([
            // If no explicit user ID is provided, capture the currently authenticated user.
            'user_id' => $userId ?? Auth::id(),
            'action' => $action,
            // Store the short model class name (e.g. 'Asset', 'AssetAssignment') for readability.
            'entity_type' => $entity ? class_basename($entity) : null,
            'entity_id' => $entity?->getKey(),
            'description' => $description,
        ]);
    }
}
