<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Role;
use Illuminate\Http\JsonResponse;

/**
 * RoleController exposes read-only access to the system's user roles
 * (Admin, Department Officer, Staff) so that administrators can populate
 * role selection fields when registering or updating employee accounts.
 */
class RoleController extends Controller
{
    /**
     * List all available system roles.
     * Restricted to Admin users via route middleware.
     */
    public function index(): JsonResponse
    {
        $roles = Role::query()
            ->withCount('users') // Includes the number of users assigned to each role.
            ->orderBy('id')
            ->get();

        return response()->json([
            'data' => $roles,
        ]);
    }
}
