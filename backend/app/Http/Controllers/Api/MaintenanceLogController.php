<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MaintenanceLog;
use App\Models\MaintenanceRequest;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/**
 * MaintenanceLogController manages official maintenance work logs linked to
 * a MaintenanceRequest.
 *
 * Maintenance principles (per ABOUT_PROJECT.md Section 6):
 * - A MaintenanceLog documents actual diagnostic, repair, or resolution work performed.
 * - Only Admin users may create official maintenance logs; requesters are not
 *   permitted to create or edit official maintenance logs.
 * - Requesters (Staff and Department Officers) may view logs attached to
 *   maintenance requests they are authorized to view.
 */
class MaintenanceLogController extends Controller
{
    /**
     * List all maintenance work logs for a specific maintenance request.
     */
    public function index(
        Request $request,
        MaintenanceRequest $maintenanceRequest,
        MaintenanceRequestController $requestController
    ): JsonResponse {
        if (!$requestController->canView($request->user(), $maintenanceRequest)) {
            return response()->json([
                'message' => 'You do not have permission to view logs for this maintenance request.',
            ], 403);
        }

        $logs = $maintenanceRequest->logs()
            ->with('recordedBy:id,name,email')
            ->orderByDesc('performed_at')
            ->get();

        return response()->json([
            'data' => $logs,
        ]);
    }

    /**
     * Record a new official maintenance log entry for a maintenance request (Admin only).
     *
     * Optionally allows the Admin to update the parent maintenance request's
     * status (e.g., to 'in_progress' or 'resolved') in the same transaction.
     */
    public function store(Request $request, MaintenanceRequest $maintenanceRequest): JsonResponse
    {
        $authUser = $request->user();

        $validated = $request->validate([
            'activity_type' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'performed_at' => ['nullable', 'date'],
            // Optional status update on the parent maintenance request.
            'request_status' => ['sometimes', Rule::in(MaintenanceRequestController::STATUSES)],
        ]);

        $log = DB::transaction(function () use ($maintenanceRequest, $validated, $authUser) {
            $newLog = MaintenanceLog::create([
                'maintenance_request_id' => $maintenanceRequest->id,
                'recorded_by' => $authUser->id,
                'activity_type' => $validated['activity_type'],
                'description' => $validated['description'],
                'performed_at' => $validated['performed_at'] ?? now(),
            ]);

            // Ensure the maintenance request has a handler assigned and apply optional status transition.
            $requestUpdates = [];
            if ($maintenanceRequest->handled_by === null) {
                $requestUpdates['handled_by'] = $authUser->id;
            }

            if (isset($validated['request_status'])) {
                $requestUpdates['status'] = $validated['request_status'];
                if (
                    in_array($validated['request_status'], ['resolved', 'closed'], true) &&
                    $maintenanceRequest->resolved_at === null
                ) {
                    $requestUpdates['resolved_at'] = now();
                }
            }

            if (!empty($requestUpdates)) {
                $maintenanceRequest->update($requestUpdates);
            }

            ActivityLogger::log(
                'maintenance_log.created',
                "Recorded maintenance log ('{$newLog->activity_type}') on request #{$maintenanceRequest->id}.",
                $newLog
            );

            return $newLog;
        });

        $log->load('recordedBy:id,name,email');

        return response()->json([
            'message' => 'Maintenance log recorded successfully.',
            'data' => $log,
        ], 201);
    }
}
