<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;

// API health check
Route::get('/health', function () {
    return response()->json([
        'success' => true,
        'message' => 'Air Peace ITAM API is running.',
        'application' => 'Air Peace ITAM',
    ]);
});

// Public authentication route
Route::post('/login', [AuthController::class, 'login']);

// Protected authentication routes
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', [AuthController::class, 'user']);

    Route::post('/logout', [AuthController::class, 'logout']);
    
    Route::middleware('role:Admin')->get(
    '/admin/access-check',
    function (Request $request) {
        return response()->json([
            'success' => true,
            'message' => 'Admin access granted.',
            'role' => $request->user()->role?->name,
        ]);
    }
);
}); //auth:sanctum ensures that unauthenticated requests cannot access protected routes.