<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Asset;
use App\Models\AssetAssignment;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/**
 * AssetAssignmentController manages the allocation, return, reassignment,
 * and historical tracking of IT assets.
 *
 * Core lifecycle principles enforced here (per ABOUT_PROJECT.md Section 5):
 * 1. An asset may have multiple historical assignments over its lifetime,
 *    but at most ONE active assignment (`returned_at IS NULL`) at any time.
 * 2. Returning or reassigning an asset never deletes previous assignment rows;
 *    it stamps `returned_at` on the active record.
 * 3. Every assignment snapshots `department_id` at the time of allocation so
 *    historical department context is preserved even if an employee later moves.
 * 4. A returned asset is NOT automatically marked `available` if it requires
 *    maintenance or another disposition (e.g., `under_maintenance`, `retired`,
 *    or when returned in `damaged`/`poor` condition).
 * 5. Role boundaries:
 *    - Admin: Manages organization-wide assignments, returns, and reassignments.
 *    - Department Officer: Allocates, returns, and reassigns assets strictly
 *      within their own assigned department.
 *    - Staff: Read-only access to their own assignment history.
 */
class AssetAssignmentController extends Controller
{
    /**
     * List asset assignment records scoped by the authenticated user's role.
     */
    public function index(Request $request): JsonResponse
    {
        $authUser = $request->user();
        $roleName = $authUser->role?->name;

        $query = AssetAssignment::query()->with([
            'asset:id,category_id,department_id,asset_tag,name,serial_number,status,condition',
            'asset.category:id,name',
            'user:id,name,email,employee_number,department_id',
            'assignedBy:id,name,email',
            'department:id,name,code',
        ]);

        // Scope visibility according to user role.
        if ($roleName === 'Staff') {
            $query->where('user_id', $authUser->id);
        } elseif ($roleName === 'Department Officer') {
            if (!$authUser->department_id) {
                return response()->json([
                    'message' => 'Your account is not assigned to a department.',
                ], 403);
            }

            $query->where('department_id', $authUser->department_id);
        } elseif ($request->filled('department_id')) {
            $query->where('department_id', $request->query('department_id'));
        }

        // Optional filters by asset, recipient employee, or active/returned status.
        if ($request->filled('asset_id')) {
            $query->where('asset_id', $request->query('asset_id'));
        }

        if ($request->filled('user_id') && $roleName !== 'Staff') {
            $query->where('user_id', $request->query('user_id'));
        }

        if ($request->filled('active')) {
            $isActive = filter_var($request->query('active'), FILTER_VALIDATE_BOOLEAN);
            if ($isActive) {
                $query->whereNull('returned_at');
            } else {
                $query->whereNotNull('returned_at');
            }
        }

        $assignments = $query->orderByDesc('assigned_at')->get();

        return response()->json([
            'data' => $assignments,
        ]);
    }

    /**
     * Display a specific assignment record, enforcing role access boundaries.
     */
    public function show(Request $request, AssetAssignment $assignment): JsonResponse
    {
        $authUser = $request->user();
        $roleName = $authUser->role?->name;

        if ($roleName === 'Staff' && $assignment->user_id !== $authUser->id) {
            return response()->json([
                'message' => 'You may only view your own asset assignments.',
            ], 403);
        }

        if (
            $roleName === 'Department Officer' &&
            $assignment->department_id !== $authUser->department_id
        ) {
            return response()->json([
                'message' => 'You may only view assignments within your department.',
            ], 403);
        }

        $assignment->load([
            'asset.category:id,name',
            'user:id,name,email,employee_number',
            'assignedBy:id,name,email',
            'department:id,name,code',
        ]);

        return response()->json([
            'data' => $assignment,
        ]);
    }

    /**
     * Allocate an available IT asset to an employee (Admin and Department Officer).
     */
    public function store(Request $request): JsonResponse
    {
        $authUser = $request->user();
        $roleName = $authUser->role?->name;

        $validated = $request->validate([
            'asset_id' => ['required', 'exists:assets,id'],
            'user_id' => ['required', 'exists:users,id'],
            'department_id' => ['nullable', 'exists:departments,id'],
            'assigned_at' => ['nullable', 'date'],
            'notes' => ['nullable', 'string'],
        ]);

        $asset = Asset::findOrFail($validated['asset_id']);
        $recipient = User::findOrFail($validated['user_id']);

        // 1. Ensure the recipient employee account is currently active.
        if (!$recipient->is_active) {
            return response()->json([
                'message' => 'Cannot assign an IT asset to an inactive employee account.',
            ], 422);
        }

        // 2. Enforce department boundaries for Department Officers.
        if ($roleName === 'Department Officer') {
            if (!$authUser->department_id) {
                return response()->json([
                    'message' => 'Your account is not assigned to a department.',
                ], 403);
            }

            if ($recipient->department_id !== $authUser->department_id) {
                return response()->json([
                    'message' => 'Department Officers can only allocate assets to employees within their own department.',
                ], 403);
            }

            if (
                $asset->department_id !== null &&
                $asset->department_id !== $authUser->department_id
            ) {
                return response()->json([
                    'message' => 'You cannot allocate an asset owned by another department.',
                ], 403);
            }
        }

        // 3. Ensure the asset is available and has no active assignment.
        if ($asset->status !== 'available') {
            return response()->json([
                'message' => "Asset '{$asset->asset_tag}' cannot be assigned because its current status is '{$asset->status}'.",
            ], 422);
        }

        if ($asset->activeAssignment()->exists()) {
            return response()->json([
                'message' => "Asset '{$asset->asset_tag}' already has an active assignment.",
            ], 422);
        }

        // Determine the department snapshot for this assignment record.
        $assignmentDepartmentId = $validated['department_id']
            ?? $recipient->department_id
            ?? $asset->department_id
            ?? $authUser->department_id;

        // 4. Create the assignment and update the asset status atomically inside a transaction.
        $assignment = DB::transaction(function () use (
            $asset,
            $recipient,
            $authUser,
            $assignmentDepartmentId,
            $validated
        ) {
            // Double-check with a row lock inside the transaction to prevent race conditions.
            $lockedAsset = Asset::where('id', $asset->id)->lockForUpdate()->first();

            if ($lockedAsset->activeAssignment()->exists()) {
                abort(422, "Asset '{$lockedAsset->asset_tag}' already has an active assignment.");
            }

            $newAssignment = AssetAssignment::create([
                'asset_id' => $lockedAsset->id,
                'user_id' => $recipient->id,
                'assigned_by' => $authUser->id,
                'department_id' => $assignmentDepartmentId,
                'assigned_at' => $validated['assigned_at'] ?? now(),
                'returned_at' => null,
                'notes' => $validated['notes'] ?? null,
            ]);

            // Update the asset's operational status to 'assigned'.
            $lockedAsset->update([
                'status' => 'assigned',
                'department_id' => $lockedAsset->department_id ?? $assignmentDepartmentId,
            ]);

            ActivityLogger::log(
                'asset.assigned',
                "Assigned asset '{$lockedAsset->name}' ({$lockedAsset->asset_tag}) to '{$recipient->name}'.",
                $newAssignment
            );

            return $newAssignment;
        });

        $assignment->load([
            'asset.category:id,name',
            'user:id,name,email,employee_number',
            'assignedBy:id,name',
            'department:id,name,code',
        ]);

        return response()->json([
            'message' => 'IT asset assigned successfully.',
            'data' => $assignment,
        ], 201);
    }

    /**
     * Record the return of an assigned IT asset (Admin and Department Officer).
     *
     * Per ABOUT_PROJECT.md Section 5:
     * - Returning an asset preserves the assignment row by stamping `returned_at`.
     * - A returned asset is NOT automatically marked `available` if it requires
     *   maintenance or another disposition (e.g., `under_maintenance`, `retired`, `disposed`).
     */
    public function returnAsset(Request $request, AssetAssignment $assignment): JsonResponse
    {
        $authUser = $request->user();
        $roleName = $authUser->role?->name;

        // Ensure the assignment hasn't already been returned.
        if ($assignment->returned_at !== null) {
            return response()->json([
                'message' => 'This asset assignment has already been returned.',
            ], 422);
        }

        // Enforce department restriction for Department Officers.
        if (
            $roleName === 'Department Officer' &&
            $assignment->department_id !== $authUser->department_id
        ) {
            return response()->json([
                'message' => 'You may only process returns for assignments within your department.',
            ], 403);
        }

        $validated = $request->validate([
            'condition' => ['sometimes', Rule::in(AssetController::CONDITIONS)],
            // Post-return disposition status: defaults to 'available' unless maintenance/retirement is needed.
            'status' => ['sometimes', Rule::in(['available', 'under_maintenance', 'retired', 'disposed'])],
            'returned_at' => ['nullable', 'date'],
            'notes' => ['nullable', 'string'],
        ]);

        $asset = $assignment->asset;
        $newCondition = $validated['condition'] ?? $asset->condition;

        // If the caller did not specify an explicit post-return status, determine it
        // safely: assets returned in 'damaged' or 'poor' condition default to
        // 'under_maintenance' rather than automatically becoming 'available'.
        if (isset($validated['status'])) {
            $newStatus = $validated['status'];
        } elseif (in_array($newCondition, ['damaged', 'poor'], true)) {
            $newStatus = 'under_maintenance';
        } else {
            $newStatus = 'available';
        }

        DB::transaction(function () use ($assignment, $asset, $validated, $newCondition, $newStatus) {
            $updatedNotes = $assignment->notes;
            if (!empty($validated['notes'])) {
                $updatedNotes = $updatedNotes
                    ? $updatedNotes . "\nReturn note: " . $validated['notes']
                    : 'Return note: ' . $validated['notes'];
            }

            $assignment->update([
                'returned_at' => $validated['returned_at'] ?? now(),
                'notes' => $updatedNotes,
            ]);

            $asset->update([
                'condition' => $newCondition,
                'status' => $newStatus,
            ]);

            ActivityLogger::log(
                'asset.returned',
                "Returned asset '{$asset->name}' ({$asset->asset_tag}); status set to '{$newStatus}', condition '{$newCondition}'.",
                $assignment
            );
        });

        $assignment->load([
            'asset.category:id,name',
            'user:id,name,email,employee_number',
            'assignedBy:id,name',
            'department:id,name,code',
        ]);

        return response()->json([
            'message' => 'IT asset returned successfully.',
            'data' => $assignment,
        ]);
    }

    /**
     * Reassign a currently assigned IT asset to a different employee
     * (Admin and Department Officer).
     *
     * Closes the existing active assignment (`returned_at = now()`) so historical
     * accountability is preserved, and creates a new active assignment record.
     */
    public function reassign(Request $request, AssetAssignment $assignment): JsonResponse
    {
        $authUser = $request->user();
        $roleName = $authUser->role?->name;

        if ($assignment->returned_at !== null) {
            return response()->json([
                'message' => 'Cannot reassign a historical assignment that has already been returned. Create a new assignment instead.',
            ], 422);
        }

        if (
            $roleName === 'Department Officer' &&
            $assignment->department_id !== $authUser->department_id
        ) {
            return response()->json([
                'message' => 'You may only reassign assets within your department.',
            ], 403);
        }

        $validated = $request->validate([
            'user_id' => ['required', 'exists:users,id'],
            'department_id' => ['nullable', 'exists:departments,id'],
            'condition' => ['sometimes', Rule::in(AssetController::CONDITIONS)],
            'notes' => ['nullable', 'string'],
        ]);

        if ((int) $validated['user_id'] === (int) $assignment->user_id) {
            return response()->json([
                'message' => 'The asset is already assigned to this employee.',
            ], 422);
        }

        $newRecipient = User::findOrFail($validated['user_id']);

        if (!$newRecipient->is_active) {
            return response()->json([
                'message' => 'Cannot reassign an IT asset to an inactive employee account.',
            ], 422);
        }

        if (
            $roleName === 'Department Officer' &&
            $newRecipient->department_id !== $authUser->department_id
        ) {
            return response()->json([
                'message' => 'Department Officers can only reassign assets to employees within their own department.',
            ], 403);
        }

        $asset = $assignment->asset;
        $newDepartmentId = $validated['department_id']
            ?? $newRecipient->department_id
            ?? $assignment->department_id;

        $newAssignment = DB::transaction(function () use (
            $assignment,
            $asset,
            $newRecipient,
            $authUser,
            $newDepartmentId,
            $validated
        ) {
            $timestamp = now();

            // 1. Close the previous assignment without erasing it.
            $assignment->update([
                'returned_at' => $timestamp,
            ]);

            // 2. Create the new active assignment record.
            $created = AssetAssignment::create([
                'asset_id' => $asset->id,
                'user_id' => $newRecipient->id,
                'assigned_by' => $authUser->id,
                'department_id' => $newDepartmentId,
                'assigned_at' => $timestamp,
                'returned_at' => null,
                'notes' => $validated['notes'] ?? null,
            ]);

            // 3. Update asset condition/department if provided while keeping status 'assigned'.
            $assetUpdates = ['status' => 'assigned'];
            if (isset($validated['condition'])) {
                $assetUpdates['condition'] = $validated['condition'];
            }
            if ($newDepartmentId) {
                $assetUpdates['department_id'] = $newDepartmentId;
            }
            $asset->update($assetUpdates);

            ActivityLogger::log(
                'asset.reassigned',
                "Reassigned asset '{$asset->name}' ({$asset->asset_tag}) to '{$newRecipient->name}'.",
                $created
            );

            return $created;
        });

        $newAssignment->load([
            'asset.category:id,name',
            'user:id,name,email,employee_number',
            'assignedBy:id,name',
            'department:id,name,code',
        ]);

        return response()->json([
            'message' => 'IT asset reassigned successfully.',
            'data' => $newAssignment,
        ], 201);
    }
}
