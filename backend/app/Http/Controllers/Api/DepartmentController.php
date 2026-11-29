<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Department;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * DepartmentController handles organization department records.
 *
 * Responsibilities by role:
 * - Admin: Full CRUD access to create, view, update, and delete departments.
 * - Department Officer / Staff: Read access to view department information.
 */
class DepartmentController extends Controller
{
    /**
     * List all departments with counts of associated employees and IT assets.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Department::query()
            ->withCount(['users', 'assets']);

        // Optional search filter by department name or code.
        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('code', 'like', "%{$search}%");
            });
        }

        $departments = $query->orderBy('name')->get();

        return response()->json([
            'data' => $departments,
        ]);
    }

    /**
     * Create a new department record (Admin only).
     */
    public function store(Request $request): JsonResponse
    {
        // Validate that both the department name and short code are unique.
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:departments,name'],
            'code' => ['required', 'string', 'max:50', 'unique:departments,code'],
            'description' => ['nullable', 'string'],
        ]);

        // Normalize the department code to uppercase (e.g. "IT", "OPS", "HR").
        $validated['code'] = strtoupper(trim($validated['code']));

        $department = Department::create($validated);

        ActivityLogger::log(
            'department.created',
            "Created department '{$department->name}' ({$department->code}).",
            $department
        );

        return response()->json([
            'message' => 'Department created successfully.',
            'data' => $department,
        ], 201);
    }

    /**
     * Display a single department along with summary counts.
     */
    public function show(Department $department): JsonResponse
    {
        $department->loadCount(['users', 'assets', 'assignments']);

        return response()->json([
            'data' => $department,
        ]);
    }

    /**
     * Update an existing department record (Admin only).
     */
    public function update(Request $request, Department $department): JsonResponse
    {
        $validated = $request->validate([
            'name' => [
                'sometimes',
                'required',
                'string',
                'max:255',
                Rule::unique('departments', 'name')->ignore($department->id),
            ],
            'code' => [
                'sometimes',
                'required',
                'string',
                'max:50',
                Rule::unique('departments', 'code')->ignore($department->id),
            ],
            'description' => ['nullable', 'string'],
        ]);

        if (isset($validated['code'])) {
            $validated['code'] = strtoupper(trim($validated['code']));
        }

        $department->update($validated);

        ActivityLogger::log(
            'department.updated',
            "Updated department '{$department->name}' ({$department->code}).",
            $department
        );

        return response()->json([
            'message' => 'Department updated successfully.',
            'data' => $department->fresh(),
        ]);
    }

    /**
     * Delete a department record (Admin only).
     *
     * Because the schema uses `restrictOnDelete()` for users, assets, and
     * historical assignments linked to a department, we check for dependent
     * records first and return a clear 422 response instead of a raw SQL error.
     */
    public function destroy(Department $department): JsonResponse
    {
        $department->loadCount(['users', 'assets', 'assignments']);

        if (
            $department->users_count > 0 ||
            $department->assets_count > 0 ||
            $department->assignments_count > 0
        ) {
            return response()->json([
                'message' => 'Cannot delete a department that still has employees, assets, or assignment history linked to it.',
            ], 422);
        }

        $name = $department->name;
        $code = $department->code;

        $department->delete();

        ActivityLogger::log(
            'department.deleted',
            "Deleted department '{$name}' ({$code})."
        );

        return response()->json([
            'message' => 'Department deleted successfully.',
        ]);
    }
}
