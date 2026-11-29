<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Asset;
use App\Models\MaintenanceRequest;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/**
 * MaintenanceRequestController handles IT asset fault reporting and
 * maintenance request tracking.
 *
 * Maintenance principles (per ABOUT_PROJECT.md Section 6):
 * - A MaintenanceRequest is a report of an IT asset fault/problem;
 *   a MaintenanceLog documents the actual maintenance work performed.
 * - Staff and Department Officers (as well as Admin) may report faults.
 * - Staff may only report faults for IT assets currently assigned to them.
 * - Department Officers may report and monitor faults for assets within their department.
 * - Requesters may view the progress and permitted resolution information of their own requests.
 * - Only Admin manages maintenance records, status updates, and official logs.
 */
class MaintenanceRequestController extends Controller
{
    /**
     * Valid priority levels defined by the `maintenance_requests` table enum.
     */
    public const PRIORITIES = ['low', 'medium', 'high', 'critical'];

    /**
     * Valid status values defined by the `maintenance_requests` table enum.
     */
    public const STATUSES = ['pending', 'in_progress', 'resolved', 'rejected', 'closed'];

    /**
     * List maintenance requests scoped to the authenticated user's role.
     */
    public function index(Request $request): JsonResponse
    {
        $authUser = $request->user();
        $roleName = $authUser->role?->name;

        $query = MaintenanceRequest::query()->with([
            'asset:id,category_id,department_id,asset_tag,name,serial_number,status,condition',
            'asset.category:id,name',
            'reporter:id,name,email,employee_number',
            'handler:id,name,email',
            'logs' => fn ($q) => $q->with('recordedBy:id,name')->orderByDesc('performed_at'),
        ]);

        // Enforce role-based visibility boundaries.
        if ($roleName === 'Staff') {
            $query->where('reported_by', $authUser->id);
        } elseif ($roleName === 'Department Officer') {
            if (!$authUser->department_id) {
                return response()->json([
                    'message' => 'Your account is not assigned to a department.',
                ], 403);
            }

            $departmentId = $authUser->department_id;
            $query->where(function ($q) use ($authUser, $departmentId) {
                $q->where('reported_by', $authUser->id)
                    ->orWhereHas('asset', function ($assetQuery) use ($departmentId) {
                        $assetQuery->where('department_id', $departmentId);
                    });
            });
        }

        // Optional filters by asset, status, priority, or keyword search.
        if ($request->filled('asset_id')) {
            $query->where('asset_id', $request->query('asset_id'));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        if ($request->filled('priority')) {
            $query->where('priority', $request->query('priority'));
        }

        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        $requests = $query->orderByDesc('reported_at')->get();

        return response()->json([
            'data' => $requests,
        ]);
    }

    /**
     * Submit a new fault / maintenance request (Staff, Department Officer, and Admin).
     */
    public function store(Request $request): JsonResponse
    {
        $authUser = $request->user();
        $roleName = $authUser->role?->name;

        $validated = $request->validate([
            'asset_id' => ['required', 'exists:assets,id'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['required', 'string'],
            'priority' => ['sometimes', Rule::in(self::PRIORITIES)],
        ]);

        $asset = Asset::findOrFail($validated['asset_id']);

        // Enforce asset ownership / assignment checks based on role.
        if ($roleName === 'Staff') {
            $isAssignedToStaff = $asset->activeAssignment()
                ->where('user_id', $authUser->id)
                ->exists();

            if (!$isAssignedToStaff) {
                return response()->json([
                    'message' => 'Staff members may only report faults for IT assets currently assigned to them.',
                ], 403);
            }
        } elseif ($roleName === 'Department Officer') {
            $belongsToDept = $asset->department_id === $authUser->department_id ||
                $asset->activeAssignment()->where('department_id', $authUser->department_id)->exists() ||
                $asset->activeAssignment()->where('user_id', $authUser->id)->exists();

            if (!$authUser->department_id || !$belongsToDept) {
                return response()->json([
                    'message' => 'Department Officers may only report faults for IT assets within their department.',
                ], 403);
            }
        }

        $maintenanceRequest = MaintenanceRequest::create([
            'asset_id' => $asset->id,
            'reported_by' => $authUser->id,
            'handled_by' => null,
            'title' => $validated['title'],
            'description' => $validated['description'],
            'priority' => $validated['priority'] ?? 'medium',
            'status' => 'pending',
            'reported_at' => now(),
            'resolved_at' => null,
        ]);

        $maintenanceRequest->load([
            'asset:id,category_id,department_id,asset_tag,name,serial_number,status,condition',
            'asset.category:id,name',
            'reporter:id,name,email,employee_number',
        ]);

        ActivityLogger::log(
            'maintenance_request.created',
            "Reported fault '{$maintenanceRequest->title}' for asset '{$asset->name}' ({$asset->asset_tag}).",
            $maintenanceRequest
        );

        return response()->json([
            'message' => 'Maintenance request submitted successfully.',
            'data' => $maintenanceRequest,
        ], 201);
    }

    /**
     * Display a specific maintenance request along with its official maintenance logs.
     */
    public function show(Request $request, MaintenanceRequest $maintenanceRequest): JsonResponse
    {
        if (!$this->canView($request->user(), $maintenanceRequest)) {
            return response()->json([
                'message' => 'You do not have permission to view this maintenance request.',
            ], 403);
        }

        $maintenanceRequest->load([
            'asset:id,category_id,department_id,asset_tag,name,serial_number,status,condition',
            'asset.category:id,name',
            'reporter:id,name,email,employee_number',
            'handler:id,name,email',
            'logs' => fn ($q) => $q->with('recordedBy:id,name')->orderByDesc('performed_at'),
        ]);

        return response()->json([
            'data' => $maintenanceRequest,
        ]);
    }

    /**
     * Update a maintenance request's status, priority, handler, or associated
     * asset state (Admin only).
     */
    public function update(Request $request, MaintenanceRequest $maintenanceRequest): JsonResponse
    {
        $authUser = $request->user();

        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'required', 'string'],
            'priority' => ['sometimes', Rule::in(self::PRIORITIES)],
            'status' => ['sometimes', Rule::in(self::STATUSES)],
            'handled_by' => ['nullable', 'exists:users,id'],
            'resolved_at' => ['nullable', 'date'],
            // Optional synchronized updates to the affected asset's status and condition.
            'asset_status' => ['sometimes', Rule::in(AssetController::STATUSES)],
            'asset_condition' => ['sometimes', Rule::in(AssetController::CONDITIONS)],
        ]);

        DB::transaction(function () use ($maintenanceRequest, $validated, $authUser) {
            $updates = collect($validated)
                ->only(['title', 'description', 'priority', 'status', 'handled_by', 'resolved_at'])
                ->toArray();

            // If an Admin updates a request without specifying a handler, assign them as handler.
            if (!array_key_exists('handled_by', $updates) && $maintenanceRequest->handled_by === null) {
                $updates['handled_by'] = $authUser->id;
            }

            // Stamp `resolved_at` automatically when transitioning to 'resolved' or 'closed'.
            if (
                isset($updates['status']) &&
                in_array($updates['status'], ['resolved', 'closed'], true) &&
                empty($updates['resolved_at']) &&
                $maintenanceRequest->resolved_at === null
            ) {
                $updates['resolved_at'] = now();
            }

            $maintenanceRequest->update($updates);

            // Apply optional synchronized asset status/condition updates if requested by Admin.
            $assetUpdates = [];
            if (isset($validated['asset_status'])) {
                $assetUpdates['status'] = $validated['asset_status'];
            }
            if (isset($validated['asset_condition'])) {
                $assetUpdates['condition'] = $validated['asset_condition'];
            }
            if (!empty($assetUpdates)) {
                $maintenanceRequest->asset()->update($assetUpdates);
            }

            ActivityLogger::log(
                'maintenance_request.updated',
                "Updated maintenance request #{$maintenanceRequest->id} ('{$maintenanceRequest->title}') status to '{$maintenanceRequest->status}'.",
                $maintenanceRequest
            );
        });

        $maintenanceRequest->load([
            'asset:id,category_id,department_id,asset_tag,name,serial_number,status,condition',
            'asset.category:id,name',
            'reporter:id,name,email,employee_number',
            'handler:id,name,email',
            'logs' => fn ($q) => $q->with('recordedBy:id,name')->orderByDesc('performed_at'),
        ]);

        return response()->json([
            'message' => 'Maintenance request updated successfully.',
            'data' => $maintenanceRequest,
        ]);
    }

    /**
     * Determine whether the given user is permitted to view a maintenance request.
     */
    public function canView($user, MaintenanceRequest $maintenanceRequest): bool
    {
        $roleName = $user->role?->name;

        if ($roleName === 'Admin') {
            return true;
        }

        if ($maintenanceRequest->reported_by === $user->id) {
            return true;
        }

        if ($roleName === 'Department Officer' && $user->department_id) {
            return $maintenanceRequest->asset()
                ->where('department_id', $user->department_id)
                ->exists();
        }

        return false;
    }
}
