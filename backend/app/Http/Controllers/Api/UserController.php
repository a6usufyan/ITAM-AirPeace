<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * UserController manages employee accounts needed for IT asset management.
 *
 * Responsibilities by role (per ABOUT_PROJECT.md Section 3):
 * - Admin: Manually registers and manages all employee accounts across the organization.
 * - Department Officer: May list and view active employees within their own department
 *   in order to allocate department IT assets to them.
 * - Staff: Cannot manage or list other employee accounts.
 */
class UserController extends Controller
{
    /**
     * List employee accounts.
     * - Admin sees all employees (with optional filtering by department, role, active state, or search).
     * - Department Officer only sees employees belonging to their own department.
     */
    public function index(Request $request): JsonResponse
    {
        $authUser = $request->user();
        $roleName = $authUser->role?->name;

        $query = User::query()
            ->with(['role:id,name', 'department:id,name,code']);

        // Enforce department boundary for Department Officers.
        if ($roleName === 'Department Officer') {
            if (!$authUser->department_id) {
                return response()->json([
                    'message' => 'Your account is not assigned to a department.',
                ], 403);
            }

            $query->where('department_id', $authUser->department_id);
        } elseif ($request->filled('department_id')) {
            // Admin may filter by any department_id.
            $query->where('department_id', $request->query('department_id'));
        }

        // Optional filter by role_id.
        if ($request->filled('role_id')) {
            $query->where('role_id', $request->query('role_id'));
        }

        // Optional filter by active status (e.g. ?is_active=1).
        if ($request->filled('is_active')) {
            $query->where(
                'is_active',
                filter_var($request->query('is_active'), FILTER_VALIDATE_BOOLEAN)
            );
        }

        // Optional search by name, email, or employee number.
        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('employee_number', 'like', "%{$search}%");
            });
        }

        $users = $query->orderBy('name')->get();

        return response()->json([
            'data' => $users,
        ]);
    }

    /**
     * Manually register a new employee account (Admin only).
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
            'role_id' => ['required', 'exists:roles,id'],
            'department_id' => ['nullable', 'exists:departments,id'],
            'employee_number' => ['nullable', 'string', 'max:255', 'unique:users,employee_number'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        // Note: The User model casts 'password' => 'hashed', so Laravel hashes
        // the plain-text password automatically before persisting to MySQL.
        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
            'role_id' => $validated['role_id'],
            'department_id' => $validated['department_id'] ?? null,
            'employee_number' => $validated['employee_number'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        $user->load(['role:id,name', 'department:id,name,code']);

        ActivityLogger::log(
            'user.created',
            "Registered employee account for '{$user->name}' ({$user->email}) with role '{$user->role?->name}'.",
            $user
        );

        return response()->json([
            'message' => 'Employee account registered successfully.',
            'data' => $user,
        ], 201);
    }

    /**
     * Display a specific employee account along with active asset assignments.
     * - Admin can view any employee.
     * - Department Officer can only view employees in their own department.
     */
    public function show(Request $request, User $user): JsonResponse
    {
        $authUser = $request->user();

        if (
            $authUser->role?->name === 'Department Officer' &&
            $user->department_id !== $authUser->department_id
        ) {
            return response()->json([
                'message' => 'You may only view employees within your assigned department.',
            ], 403);
        }

        $user->load([
            'role:id,name',
            'department:id,name,code',
            // Include active asset assignments currently held by this employee.
            'assignments' => fn ($query) => $query->whereNull('returned_at')->with('asset'),
        ]);

        return response()->json([
            'data' => $user,
        ]);
    }

    /**
     * Update an existing employee account (Admin only).
     * Supports updating profile details, department, role, active state, or resetting password.
     */
    public function update(Request $request, User $user): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'email' => [
                'sometimes',
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
            'password' => ['sometimes', 'nullable', 'string', 'min:8'],
            'role_id' => ['sometimes', 'required', 'exists:roles,id'],
            'department_id' => ['nullable', 'exists:departments,id'],
            'employee_number' => [
                'nullable',
                'string',
                'max:255',
                Rule::unique('users', 'employee_number')->ignore($user->id),
            ],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        // Prevent an administrator from deactivating their own currently logged-in account.
        if (
            array_key_exists('is_active', $validated) &&
            $validated['is_active'] === false &&
            $request->user()->id === $user->id
        ) {
            return response()->json([
                'message' => 'You cannot deactivate your own active administrator account.',
            ], 422);
        }

        // If password was submitted as empty/null during a general profile update, omit it.
        if (array_key_exists('password', $validated) && empty($validated['password'])) {
            unset($validated['password']);
        }

        $user->update($validated);
        $user->load(['role:id,name', 'department:id,name,code']);

        ActivityLogger::log(
            'user.updated',
            "Updated employee account for '{$user->name}' ({$user->email}).",
            $user
        );

        return response()->json([
            'message' => 'Employee account updated successfully.',
            'data' => $user,
        ]);
    }
}
