<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * Authenticate an existing user.
     */
    public function login(Request $request) //login() validates credentials and creates an authenticated session.
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (!Auth::attempt($credentials)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        $request->session()->regenerate();

        $user = $request->user();

        if (!$user->is_active) {
            Auth::logout();

            $request->session()->invalidate();
            $request->session()->regenerateToken();

            return response()->json([
                'message' => 'Your account is inactive. Contact your administrator.',
            ], 403);
        }

        return response()->json([
            'message' => 'Login successful.',
            'user' => $this->userData($user),
        ]);
    }

    /**
     * Return the currently authenticated user.
     */
    public function user(Request $request)
    {
        return response()->json([
            'user' => $this->userData($request->user()),
        ]);
    }

    /**
     * Log out the current user.
     */
    public function logout(Request $request)
    {
        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json([
            'message' => 'Logout successful.',
        ]);
    } //logout() ends the session and invalidates its identifier.

    /**
     * Return safe user information.
     */
    private function userData($user): array
    {
        $user->load([
            'role:id,name',
            'department:id,name,code',
        ]); //userData() controls which user information is exposed through the API.

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'employee_number' => $user->employee_number,
            'is_active' => $user->is_active,
            'role' => $user->role?->name,
            'department' => $user->department?->name,
        ]; //user() returns the currently authenticated user's information.
    } //is_active is checked after authentication.
        //An inactive employee cannot continue using the application.
}