<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Asset;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * AssetController manages the IT asset inventory register.
 *
 * Key design principles (per ABOUT_PROJECT.md Sections 3, 5 & 9):
 * - An asset record represents the equipment itself; historical assignments are
 *   stored separately in `asset_assignments`.
 * - Asset `status` (available, assigned, under_maintenance, retired, disposed)
 *   and physical `condition` (new, good, fair, damaged, poor) are distinct fields.
 * - Role-based data access:
 *   - Admin: Organization-wide access to view, create, update, and retire/soft-delete assets.
 *   - Department Officer: Views assets belonging to or assigned within their department.
 *   - Staff: Views only assets currently assigned to them.
 */
class AssetController extends Controller
{
    /**
     * Valid physical condition values defined by the `assets` table enum.
     */
    public const CONDITIONS = ['new', 'good', 'fair', 'damaged', 'poor'];

    /**
     * Valid operational/administrative status values defined by the `assets` table enum.
     */
    public const STATUSES = ['available', 'assigned', 'under_maintenance', 'retired', 'disposed'];

    /**
     * List IT assets scoped to the authenticated user's role.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $roleName = $user->role?->name;

        $query = Asset::query()->with([
            'category:id,name',
            'department:id,name,code',
            'activeAssignment.user:id,name,email,employee_number',
            'activeAssignment.department:id,name,code',
        ]);

        // Enforce role-based visibility boundaries on the backend.
        if ($roleName === 'Staff') {
            // Staff members may only view assets currently assigned to them.
            $query->whereHas('activeAssignment', function ($q) use ($user) {
                $q->where('user_id', $user->id);
            });
        } elseif ($roleName === 'Department Officer') {
            // Department Officers may only view assets owned by or assigned to their department.
            if (!$user->department_id) {
                return response()->json([
                    'message' => 'Your account is not assigned to a department.',
                ], 403);
            }

            $departmentId = $user->department_id;
            $query->where(function ($q) use ($departmentId) {
                $q->where('department_id', $departmentId)
                    ->orWhereHas('activeAssignment', function ($sub) use ($departmentId) {
                        $sub->where('department_id', $departmentId);
                    });
            });
        } elseif ($request->filled('department_id')) {
            // Admin may filter by any department_id.
            $query->where('department_id', $request->query('department_id'));
        }

        // Optional filters by category, operational status, and physical condition.
        if ($request->filled('category_id')) {
            $query->where('category_id', $request->query('category_id'));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        if ($request->filled('condition')) {
            $query->where('condition', $request->query('condition'));
        }

        // Optional search across asset tag, name, serial number, brand, model, or location.
        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('asset_tag', 'like', "%{$search}%")
                    ->orWhere('name', 'like', "%{$search}%")
                    ->orWhere('serial_number', 'like', "%{$search}%")
                    ->orWhere('brand', 'like', "%{$search}%")
                    ->orWhere('model', 'like', "%{$search}%")
                    ->orWhere('location', 'like', "%{$search}%");
            });
        }

        $assets = $query->orderByDesc('updated_at')->get();

        return response()->json([
            'data' => $assets,
        ]);
    }

    /**
     * Convenience endpoint for Staff (or any authenticated employee) to list
     * only the IT assets currently assigned to them.
     */
    public function myAssets(Request $request): JsonResponse
    {
        $user = $request->user();

        $assets = Asset::query()
            ->whereHas('activeAssignment', function ($query) use ($user) {
                $query->where('user_id', $user->id);
            })
            ->with([
                'category:id,name',
                'department:id,name,code',
                'activeAssignment.assignedBy:id,name',
                'activeAssignment.department:id,name,code',
            ])
            ->orderByDesc('updated_at')
            ->get();

        return response()->json([
            'data' => $assets,
        ]);
    }

    /**
     * Register a new IT asset in the inventory register (Admin only).
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'exists:asset_categories,id'],
            'department_id' => ['nullable', 'exists:departments,id'],
            'asset_tag' => ['required', 'string', 'max:255', 'unique:assets,asset_tag'],
            'name' => ['required', 'string', 'max:255'],
            'manufacturer' => ['nullable', 'string', 'max:255'],
            'brand' => ['nullable', 'string', 'max:255'],
            'model' => ['nullable', 'string', 'max:255'],
            'serial_number' => ['nullable', 'string', 'max:255', 'unique:assets,serial_number'],
            'condition' => ['sometimes', Rule::in(self::CONDITIONS)],
            // New assets cannot be created directly as 'assigned' without an assignment record.
            'status' => ['sometimes', Rule::in(['available', 'under_maintenance', 'retired', 'disposed'])],
            'location' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
        ]);

        $asset = Asset::create([
            'category_id' => $validated['category_id'],
            'department_id' => $validated['department_id'] ?? null,
            'asset_tag' => trim($validated['asset_tag']),
            'name' => $validated['name'],
            'manufacturer' => $validated['manufacturer'] ?? null,
            'brand' => $validated['brand'] ?? null,
            'model' => $validated['model'] ?? null,
            'serial_number' => $validated['serial_number'] ?? null,
            'condition' => $validated['condition'] ?? 'good',
            'status' => $validated['status'] ?? 'available',
            'location' => $validated['location'] ?? null,
            'description' => $validated['description'] ?? null,
        ]);

        $asset->load(['category:id,name', 'department:id,name,code']);

        ActivityLogger::log(
            'asset.created',
            "Registered IT asset '{$asset->name}' (Tag: {$asset->asset_tag}).",
            $asset
        );

        return response()->json([
            'message' => 'IT asset registered successfully.',
            'data' => $asset,
        ], 201);
    }

    /**
     * Display full details for a single IT asset, including its assignment
     * history and maintenance requests, subject to role access rules.
     */
    public function show(Request $request, Asset $asset): JsonResponse
    {
        $user = $request->user();
        $roleName = $user->role?->name;

        // Enforce role-based authorization on individual asset inspection.
        if ($roleName === 'Staff') {
            $isAssignedToStaff = $asset->activeAssignment()
                ->where('user_id', $user->id)
                ->exists();

            if (!$isAssignedToStaff) {
                return response()->json([
                    'message' => 'You may only view IT assets currently assigned to you.',
                ], 403);
            }
        } elseif ($roleName === 'Department Officer') {
            $belongsToDept = $asset->department_id === $user->department_id ||
                $asset->activeAssignment()->where('department_id', $user->department_id)->exists();

            if (!$user->department_id || !$belongsToDept) {
                return response()->json([
                    'message' => 'You may only view IT assets belonging to your department.',
                ], 403);
            }
        }

        $asset->load([
            'category:id,name',
            'department:id,name,code',
            'activeAssignment.user:id,name,email,employee_number',
            'activeAssignment.assignedBy:id,name',
            'activeAssignment.department:id,name,code',
            // Load full historical assignment timeline (most recent first).
            'assignments' => fn ($query) => $query
                ->with([
                    'user:id,name,email,employee_number',
                    'assignedBy:id,name',
                    'department:id,name,code',
                ])
                ->orderByDesc('assigned_at'),
            // Load maintenance requests reported against this asset.
            'maintenanceRequests' => fn ($query) => $query
                ->with(['reporter:id,name', 'handler:id,name'])
                ->orderByDesc('reported_at'),
        ]);

        return response()->json([
            'data' => $asset,
        ]);
    }

    /**
     * Update an IT asset's inventory details, physical condition, or administrative status (Admin only).
     */
    public function update(Request $request, Asset $asset): JsonResponse
    {
        $validated = $request->validate([
            'category_id' => ['sometimes', 'required', 'exists:asset_categories,id'],
            'department_id' => ['nullable', 'exists:departments,id'],
            'asset_tag' => [
                'sometimes',
                'required',
                'string',
                'max:255',
                Rule::unique('assets', 'asset_tag')->ignore($asset->id),
            ],
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'manufacturer' => ['nullable', 'string', 'max:255'],
            'brand' => ['nullable', 'string', 'max:255'],
            'model' => ['nullable', 'string', 'max:255'],
            'serial_number' => [
                'nullable',
                'string',
                'max:255',
                Rule::unique('assets', 'serial_number')->ignore($asset->id),
            ],
            'condition' => ['sometimes', Rule::in(self::CONDITIONS)],
            'status' => ['sometimes', Rule::in(self::STATUSES)],
            'location' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
        ]);

        $hasActiveAssignment = $asset->activeAssignment()->exists();

        // Guard against status changes that conflict with active assignment records.
        if (isset($validated['status'])) {
            if ($validated['status'] === 'assigned' && !$hasActiveAssignment) {
                return response()->json([
                    'message' => 'Cannot set asset status to "assigned" directly. Use the asset assignment endpoint so assignment history is recorded.',
                ], 422);
            }

            if (
                in_array($validated['status'], ['available', 'retired', 'disposed'], true) &&
                $hasActiveAssignment
            ) {
                return response()->json([
                    'message' => 'This asset currently has an active assignment. Return the asset before marking it as available, retired, or disposed.',
                ], 422);
            }
        }

        $asset->update($validated);
        $asset->load([
            'category:id,name',
            'department:id,name,code',
            'activeAssignment.user:id,name,email,employee_number',
        ]);

        ActivityLogger::log(
            'asset.updated',
            "Updated IT asset '{$asset->name}' (Tag: {$asset->asset_tag}).",
            $asset
        );

        return response()->json([
            'message' => 'IT asset updated successfully.',
            'data' => $asset,
        ]);
    }

    /**
     * Soft-delete (archive) an IT asset record (Admin only).
     *
     * SoftDeletes ensures historical assignment and maintenance records
     * pointing to this asset remain intact in the database.
     */
    public function destroy(Asset $asset): JsonResponse
    {
        if ($asset->activeAssignment()->exists()) {
            return response()->json([
                'message' => 'Cannot archive or delete an asset that currently has an active assignment. Return the asset first.',
            ], 422);
        }

        $tag = $asset->asset_tag;
        $name = $asset->name;

        $asset->delete(); // Performs a soft delete (`deleted_at` timestamp).

        ActivityLogger::log(
            'asset.deleted',
            "Soft-deleted IT asset '{$name}' (Tag: {$tag}).",
            $asset
        );

        return response()->json([
            'message' => 'IT asset archived successfully.',
        ]);
    }
}
