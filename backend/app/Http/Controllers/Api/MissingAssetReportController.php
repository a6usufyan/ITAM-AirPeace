<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Asset;
use App\Models\MissingAssetReport;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/**
 * MissingAssetReportController manages missing/stolen IT asset incident reports
 * and Admin review/investigation tracking.
 *
 * Role-based visibility & access:
 * - Staff: may report missing IT assets currently assigned to them and view their own reports.
 * - Department Officer: may report and view missing asset reports for assets in their department.
 * - Admin: may view all reports, update investigation/resolution status, and optionally update asset status.
 */
class MissingAssetReportController extends Controller
{
    public const INCIDENT_TYPES = [
        'misplaced',
        'lost',
        'suspected_theft',
        'unaccounted_for',
        'other',
    ];

    public const STATUSES = [
        'reported',
        'under_investigation',
        'recovered',
        'confirmed_lost',
        'closed',
    ];

    /**
     * List missing asset reports scoped to the authenticated user's role.
     */
    public function index(Request $request): JsonResponse
    {
        $authUser = $request->user();
        $roleName = $authUser->role?->name;

        $query = MissingAssetReport::query()->with([
            'asset:id,category_id,department_id,asset_tag,name,serial_number,status,condition',
            'asset.category:id,name',
            'reporter:id,name,email,employee_number',
            'department:id,name,code',
            'handler:id,name,email',
        ]);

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
                    ->orWhere('department_id', $departmentId)
                    ->orWhereHas('asset', function ($assetQuery) use ($departmentId) {
                        $assetQuery->where('department_id', $departmentId);
                    });
            });
        }

        if ($request->filled('asset_id')) {
            $query->where('asset_id', $request->query('asset_id'));
        }

        if ($request->filled('incident_type')) {
            $query->where('incident_type', $request->query('incident_type'));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('report_code', 'like', "%{$search}%")
                    ->orWhere('last_known_location', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        $reports = $query->orderByDesc('reported_at')->get();

        return response()->json([
            'data' => $reports,
        ]);
    }

    /**
     * Submit a new missing asset incident report.
     */
    public function store(Request $request): JsonResponse
    {
        $authUser = $request->user();
        $roleName = $authUser->role?->name;

        $validated = $request->validate([
            'asset_id' => ['required', 'exists:assets,id'],
            'incident_type' => ['required', Rule::in(self::INCIDENT_TYPES)],
            'last_known_location' => ['required', 'string', 'max:255'],
            'last_seen_date' => ['required', 'date'],
            'description' => ['required', 'string'],
            'declaration_confirmed' => ['required', 'accepted'],
            'evidence_file' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf,doc,docx', 'max:5120'],
            'evidence_path' => ['nullable', 'string', 'max:255'],
        ]);

        $asset = Asset::findOrFail($validated['asset_id']);

        if ($roleName === 'Staff') {
            $isAssignedToStaff = $asset->activeAssignment()
                ->where('user_id', $authUser->id)
                ->exists();

            if (!$isAssignedToStaff) {
                return response()->json([
                    'message' => 'Staff members may only report missing IT assets currently assigned to them.',
                ], 403);
            }
        } elseif ($roleName === 'Department Officer') {
            $belongsToDept = $asset->department_id === $authUser->department_id ||
                $asset->activeAssignment()->where('department_id', $authUser->department_id)->exists() ||
                $asset->activeAssignment()->where('user_id', $authUser->id)->exists();

            if (!$authUser->department_id || !$belongsToDept) {
                return response()->json([
                    'message' => 'Department Officers may only report missing IT assets within their department.',
                ], 403);
            }
        }

        $hasOpenReport = MissingAssetReport::where('asset_id', $asset->id)
            ->whereIn('status', ['reported', 'under_investigation'])
            ->exists();

        if ($hasOpenReport) {
            return response()->json([
                'message' => 'An active missing asset report already exists for this asset.',
            ], 422);
        }

        $evidencePath = $validated['evidence_path'] ?? null;
        if ($request->hasFile('evidence_file')) {
            $evidencePath = $request->file('evidence_file')->store('missing-asset-reports', 'public');
        }

        $report = MissingAssetReport::create([
            'report_code' => $this->generateReportCode(),
            'asset_id' => $asset->id,
            'reported_by' => $authUser->id,
            'department_id' => $authUser->department_id ?? $asset->department_id,
            'handled_by' => null,
            'incident_type' => $validated['incident_type'],
            'last_known_location' => $validated['last_known_location'],
            'last_seen_date' => $validated['last_seen_date'],
            'description' => $validated['description'],
            'evidence_path' => $evidencePath,
            'declaration_confirmed' => true,
            'status' => 'reported',
            'resolution_notes' => null,
            'reported_at' => now(),
            'resolved_at' => null,
        ]);

        $report->load([
            'asset:id,category_id,department_id,asset_tag,name,serial_number,status,condition',
            'asset.category:id,name',
            'reporter:id,name,email,employee_number',
            'department:id,name,code',
        ]);

        ActivityLogger::log(
            'missing_asset_report.created',
            "Reported missing asset '{$asset->name}' ({$asset->asset_tag}) under report {$report->report_code}.",
            $report
        );

        return response()->json([
            'message' => 'Missing asset report submitted successfully.',
            'data' => $report,
        ], 201);
    }

    /**
     * Display a specific missing asset report.
     */
    public function show(Request $request, MissingAssetReport $missingAssetReport): JsonResponse
    {
        if (!$this->canView($request->user(), $missingAssetReport)) {
            return response()->json([
                'message' => 'You do not have permission to view this missing asset report.',
            ], 403);
        }

        $missingAssetReport->load([
            'asset:id,category_id,department_id,asset_tag,name,serial_number,status,condition',
            'asset.category:id,name',
            'reporter:id,name,email,employee_number',
            'department:id,name,code',
            'handler:id,name,email',
        ]);

        return response()->json([
            'data' => $missingAssetReport,
        ]);
    }

    /**
     * Update a missing asset report's investigation/resolution status (Admin only).
     */
    public function update(Request $request, MissingAssetReport $missingAssetReport): JsonResponse
    {
        $authUser = $request->user();

        $validated = $request->validate([
            'status' => ['sometimes', Rule::in(self::STATUSES)],
            'handled_by' => ['nullable', 'exists:users,id'],
            'resolution_notes' => ['nullable', 'string'],
            'resolved_at' => ['nullable', 'date'],
            'asset_status' => ['sometimes', Rule::in(AssetController::STATUSES)],
        ]);

        DB::transaction(function () use ($missingAssetReport, $validated, $authUser) {
            $updates = collect($validated)
                ->only(['status', 'handled_by', 'resolution_notes', 'resolved_at'])
                ->toArray();

            if (!array_key_exists('handled_by', $updates) && $missingAssetReport->handled_by === null) {
                $updates['handled_by'] = $authUser->id;
            }

            if (
                isset($updates['status']) &&
                in_array($updates['status'], ['recovered', 'confirmed_lost', 'closed'], true) &&
                empty($updates['resolved_at']) &&
                $missingAssetReport->resolved_at === null
            ) {
                $updates['resolved_at'] = now();
            }

            $missingAssetReport->update($updates);

            if (isset($validated['asset_status'])) {
                $missingAssetReport->asset()->update([
                    'status' => $validated['asset_status'],
                ]);
            }

            ActivityLogger::log(
                'missing_asset_report.updated',
                "Updated missing asset report {$missingAssetReport->report_code} status to '{$missingAssetReport->status}'.",
                $missingAssetReport
            );
        });

        $missingAssetReport->load([
            'asset:id,category_id,department_id,asset_tag,name,serial_number,status,condition',
            'asset.category:id,name',
            'reporter:id,name,email,employee_number',
            'department:id,name,code',
            'handler:id,name,email',
        ]);

        return response()->json([
            'message' => 'Missing asset report updated successfully.',
            'data' => $missingAssetReport,
        ]);
    }

    /**
     * Determine whether the given user is permitted to view a missing asset report.
     */
    public function canView($user, MissingAssetReport $missingAssetReport): bool
    {
        $roleName = $user->role?->name;

        if ($roleName === 'Admin') {
            return true;
        }

        if ($missingAssetReport->reported_by === $user->id) {
            return true;
        }

        if ($roleName === 'Department Officer' && $user->department_id) {
            if ($missingAssetReport->department_id === $user->department_id) {
                return true;
            }

            return $missingAssetReport->asset()
                ->where('department_id', $user->department_id)
                ->exists();
        }

        return false;
    }

    /**
     * Generate a unique human-readable missing asset report code (e.g., MAR-8C12AB).
     */
    private function generateReportCode(): string
    {
        do {
            $code = 'MAR-' . Str::upper(Str::random(6));
        } while (MissingAssetReport::where('report_code', $code)->exists());

        return $code;
    }
}
