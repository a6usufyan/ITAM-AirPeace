<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

//middleware checks the authenticated user's role against the roles permitted for a particular endpoint.
//If the role doesn't match, Laravel returns HTTP 403 Forbidden.
class EnsureUserHasRole
{
    public function handle(
        Request $request,
        Closure $next,
        string ...$roles
    ): Response {

        $user = $request->user();

        // Ensure the request has an authenticated user.
        if (!$user) {
            return response()->json([
                'message' => 'Unauthenticated.',
            ], 401);
        }

        // Ensure the account is still active.
        if (!$user->is_active) {
            return response()->json([
                'message' => 'Your account is inactive.',
            ], 403);
        }

        // Retrieve the user's assigned role.
        $userRole = $user->role?->name;

        // Check whether the role is permitted.
        if (!$userRole || !in_array($userRole, $roles, true)) {
            return response()->json([
                'message' => 'You do not have permission to perform this action.',
            ], 403);
        }

        return $next($request);
    }
}
