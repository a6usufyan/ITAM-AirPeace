<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ActivityLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * ActivityLogController provides read-only audit trail access for Admin users
 * to review actions performed across the ITAM system.
 */
class ActivityLogController extends Controller
{
    /**
     * List recorded activity logs (Admin only).
     */
    public function index(Request $request): JsonResponse
    {
        $query = ActivityLog::query()
            ->with('user:id,name,email,employee_number');

        if ($request->filled('user_id')) {
            $query->where('user_id', $request->query('user_id'));
        }

        if ($request->filled('action')) {
            $query->where('action', $request->query('action'));
        }

        if ($request->filled('entity_type')) {
            $query->where('entity_type', $request->query('entity_type'));
        }

        if ($request->filled('entity_id')) {
            $query->where('entity_id', $request->query('entity_id'));
        }

        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('action', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Limit default result set to the most recent 200 log entries for performance.
        $limit = min((int) $request->query('limit', 200), 500);

        $logs = $query
            ->orderByDesc('created_at')
            ->limit($limit)
            ->get();

        return response()->json([
            'data' => $logs,
        ]);
    }
}
