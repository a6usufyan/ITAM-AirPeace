<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Asset;
use App\Models\AssetRequest;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/**
 * AssetRequestController manages staff and department IT asset requests
 * (new asset requests and replacement requests for assigned assets).
 *
 * Role-based visibility & access:
 * - Staff: may submit requests and view only their own requests.
 *   For replacement requests, Staff may only target an asset currently assigned to them.
 * - Department Officer: may submit requests and view requests within their department
 *   (plus their own requests). For replacements, may target assets in their department.
 * - Admin: may view all requests and review/update request status and review notes.
 */
class AssetRequestController extends Controller
{
    public const REQUEST_TYPES = ['new_asset', 'replacement'];

    public const STATUSES = [
        'pending',
        'under_review',
        'approved',
        'rejected',
        'fulfilled',
        'closed',
    ];

    /**
     * List asset requests scoped to the authenticated user's role.
     */
    public function index(Request $request): JsonResponse
    {
        $authUser = $request->user();
        $roleName = $authUser->role?->name;

        $query = AssetRequest::query()->with([
            'requester:id,name,email,employee_number,department_id',
            'department:id,name,code',
            'category:id,name',
            'asset:id,category_id,department_id,asset_tag,name,serial_number,status,condition',
            'reviewer:id,name,email',
        ]);

        if ($roleName === 'Staff') {
            $query->where('requested_by', $authUser->id);
        } elseif ($roleName === 'Department Officer') {
            if (!$authUser->department_id) {
                return response()->json([
                    'message' => 'Your account is not assigned to a department.',
                ], 403);
            }

            $departmentId = $authUser->department_id;
            $query->where(function ($q) use ($authUser, $departmentId) {
                $q->where('requested_by', $authUser->id)
                    ->orWhere('department_id', $departmentId);
            });
        }

        if ($request->filled('request_type')) {
            $query->where('request_type', $request->query('request_type'));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->query('category_id'));
        }

        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('request_code', 'like', "%{$search}%")
                    ->orWhere('specification', 'like', "%{$search}%")
                    ->orWhere('request_reason', 'like', "%{$search}%")
                    ->orWhere('justification', 'like', "%{$search}%");
            });
        }

        $assetRequests = $query->orderByDesc('requested_at')->get();

        return response()->json([
            'data' => $assetRequests,
        ]);
    }

    /**
     * Submit a new IT asset request (New Asset or Replacement).
     */
    public function store(Request $request): JsonResponse
    {
        $authUser = $request->user();
        $roleName = $authUser->role?->name;

        $validated = $request->validate([
            'request_type' => ['required', Rule::in(self::REQUEST_TYPES)],
            'category_id' => [
                Rule::requiredIf(fn () => $request->input('request_type') === 'new_asset'),
                'nullable',
                'exists:asset_categories,id',
            ],
            'asset_id' => [
                Rule::requiredIf(fn () => $request->input('request_type') === 'replacement'),
                'nullable',
                'exists:assets,id',
            ],
            'specification' => ['required', 'string'],
            'request_reason' => ['nullable', 'string', 'max:255'],
            'justification' => ['required', 'string'],
            'evidence_file' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf,doc,docx', 'max:5120'],
            'evidence_path' => ['nullable', 'string', 'max:255'],
        ]);

        $categoryId = $validated['category_id'] ?? null;
        $asset = null;

        if ($validated['request_type'] === 'replacement') {
            $asset = Asset::findOrFail($validated['asset_id']);

            if ($roleName === 'Staff') {
                $isAssignedToStaff = $asset->activeAssignment()
                    ->where('user_id', $authUser->id)
                    ->exists();

                if (!$isAssignedToStaff) {
                    return response()->json([
                        'message' => 'Staff members may only request replacements for IT assets currently assigned to them.',
                    ], 403);
                }
            } elseif ($roleName === 'Department Officer') {
                $belongsToDept = $asset->department_id === $authUser->department_id ||
                    $asset->activeAssignment()->where('department_id', $authUser->department_id)->exists() ||
                    $asset->activeAssignment()->where('user_id', $authUser->id)->exists();

                if (!$authUser->department_id || !$belongsToDept) {
                    return response()->json([
                        'message' => 'Department Officers may only request replacements for IT assets within their department.',
                    ], 403);
                }
            }

            // Inherit category from the replaced asset if not explicitly provided.
            $categoryId = $categoryId ?? $asset->category_id;
        }

        $evidencePath = $validated['evidence_path'] ?? null;
        if ($request->hasFile('evidence_file')) {
            $evidencePath = $request->file('evidence_file')->store('asset-requests', 'public');
        }

        $assetRequest = AssetRequest::create([
            'request_code' => $this->generateRequestCode(),
            'requested_by' => $authUser->id,
            'department_id' => $authUser->department_id,
            'request_type' => $validated['request_type'],
            'category_id' => $categoryId,
            'asset_id' => $asset?->id,
            'specification' => $validated['specification'],
            'request_reason' => $validated['request_reason'] ?? null,
            'justification' => $validated['justification'],
            'evidence_path' => $evidencePath,
            'status' => 'pending',
            'reviewed_by' => null,
            'review_notes' => null,
            'requested_at' => now(),
            'reviewed_at' => null,
        ]);

        $assetRequest->load([
            'requester:id,name,email,employee_number,department_id',
            'department:id,name,code',
            'category:id,name',
            'asset:id,category_id,department_id,asset_tag,name,serial_number,status,condition',
        ]);

        $typeLabel = $assetRequest->request_type === 'replacement' ? 'replacement' : 'new asset';
        ActivityLogger::log(
            'asset_request.created',
            "Submitted {$typeLabel} request {$assetRequest->request_code}.",
            $assetRequest
        );

        return response()->json([
            'message' => 'Asset request submitted successfully.',
            'data' => $assetRequest,
        ], 201);
    }

    /**
     * Display a specific asset request.
     */
    public function show(Request $request, AssetRequest $assetRequest): JsonResponse
    {
        if (!$this->canView($request->user(), $assetRequest)) {
            return response()->json([
                'message' => 'You do not have permission to view this asset request.',
            ], 403);
        }

        $assetRequest->load([
            'requester:id,name,email,employee_number,department_id',
            'department:id,name,code',
            'category:id,name',
            'asset:id,category_id,department_id,asset_tag,name,serial_number,status,condition',
            'reviewer:id,name,email',
        ]);

        return response()->json([
            'data' => $assetRequest,
        ]);
    }

    /**
     * Review or update an asset request's status and notes (Admin only).
     */
    public function update(Request $request, AssetRequest $assetRequest): JsonResponse
    {
        $authUser = $request->user();

        $validated = $request->validate([
            'status' => ['sometimes', Rule::in(self::STATUSES)],
            'reviewed_by' => ['nullable', 'exists:users,id'],
            'review_notes' => ['nullable', 'string'],
            'reviewed_at' => ['nullable', 'date'],
        ]);

        $updates = collect($validated)
            ->only(['status', 'reviewed_by', 'review_notes', 'reviewed_at'])
            ->toArray();

        if (!array_key_exists('reviewed_by', $updates) && $assetRequest->reviewed_by === null) {
            $updates['reviewed_by'] = $authUser->id;
        }

        if (
            isset($updates['status']) &&
            $updates['status'] !== 'pending' &&
            empty($updates['reviewed_at']) &&
            $assetRequest->reviewed_at === null
        ) {
            $updates['reviewed_at'] = now();
        }

        $assetRequest->update($updates);

        ActivityLogger::log(
            'asset_request.updated',
            "Updated asset request {$assetRequest->request_code} status to '{$assetRequest->status}'.",
            $assetRequest
        );

        $assetRequest->load([
            'requester:id,name,email,employee_number,department_id',
            'department:id,name,code',
            'category:id,name',
            'asset:id,category_id,department_id,asset_tag,name,serial_number,status,condition',
            'reviewer:id,name,email',
        ]);

        return response()->json([
            'message' => 'Asset request updated successfully.',
            'data' => $assetRequest,
        ]);
    }

    /**
     * Determine whether the given user is permitted to view an asset request.
     */
    public function canView($user, AssetRequest $assetRequest): bool
    {
        $roleName = $user->role?->name;

        if ($roleName === 'Admin') {
            return true;
        }

        if ($assetRequest->requested_by === $user->id) {
            return true;
        }

        if ($roleName === 'Department Officer' && $user->department_id) {
            return $assetRequest->department_id === $user->department_id;
        }

        return false;
    }

    /**
     * Generate a unique human-readable asset request code (e.g., AR-4F92C1).
     */
    private function generateRequestCode(): string
    {
        do {
            $code = 'AR-' . Str::upper(Str::random(6));
        } while (AssetRequest::where('request_code', $code)->exists());

        return $code;
    }
}
