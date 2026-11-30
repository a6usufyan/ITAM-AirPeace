<?php

use App\Http\Controllers\Api\ActivityLogController;
use App\Http\Controllers\Api\AssetAssignmentController;
use App\Http\Controllers\Api\AssetCategoryController;
use App\Http\Controllers\Api\AssetController;
use App\Http\Controllers\Api\AssetRequestController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DepartmentController;
use App\Http\Controllers\Api\MaintenanceLogController;
use App\Http\Controllers\Api\MaintenanceRequestController;
use App\Http\Controllers\Api\MissingAssetReportController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Air Peace ITAM API Routes
|--------------------------------------------------------------------------
|
| All routes in this file are automatically prefixed with `/api`.
| Protected routes use Laravel Sanctum (`auth:sanctum`) for stateful SPA
| session/cookie authentication and the custom `role` middleware alias
| (`App\Http\Middleware\EnsureUserHasRole`) for role-based authorization.
|
*/

// 1. Public API health check
Route::get('/health', function () {
    return response()->json([
        'success' => true,
        'message' => 'Air Peace ITAM API is running.',
        'application' => 'Air Peace ITAM',
    ]);
});

// 2. Public authentication route
Route::post('/login', [AuthController::class, 'login']);

// 3. Protected routes (require an active authenticated Sanctum session)
Route::middleware('auth:sanctum')->group(function () {

    // --- Authentication & Current User Session ---
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Admin access verification endpoint
    Route::middleware('role:Admin')->get('/admin/access-check', function (Request $request) {
        return response()->json([
            'success' => true,
            'message' => 'Admin access granted.',
            'role' => $request->user()->role?->name,
        ]);
    });

    // --- Roles (Admin only) ---
    Route::middleware('role:Admin')->get('/roles', [RoleController::class, 'index']);

    // --- Departments ---
    // Any authenticated user can list/view departments; only Admin can create, update, or delete.
    Route::get('/departments', [DepartmentController::class, 'index']);
    Route::get('/departments/{department}', [DepartmentController::class, 'show']);
    Route::middleware('role:Admin')->group(function () {
        Route::post('/departments', [DepartmentController::class, 'store']);
        Route::put('/departments/{department}', [DepartmentController::class, 'update']);
        Route::patch('/departments/{department}', [DepartmentController::class, 'update']);
        Route::delete('/departments/{department}', [DepartmentController::class, 'destroy']);
    });

    // --- Employee Accounts (Users) ---
    // Admin can list all users and register/update accounts.
    // Department Officers can list/view employees within their own department for asset allocation.
    Route::middleware('role:Admin,Department Officer')->group(function () {
        Route::get('/users', [UserController::class, 'index']);
        Route::get('/users/{user}', [UserController::class, 'show']);
    });
    Route::middleware('role:Admin')->group(function () {
        Route::post('/users', [UserController::class, 'store']);
        Route::put('/users/{user}', [UserController::class, 'update']);
        Route::patch('/users/{user}', [UserController::class, 'update']);
    });

    // --- IT Asset Categories ---
    // All authenticated users can view categories; only Admin can create, update, or delete.
    Route::get('/asset-categories', [AssetCategoryController::class, 'index']);
    Route::get('/asset-categories/{assetCategory}', [AssetCategoryController::class, 'show']);
    Route::middleware('role:Admin')->group(function () {
        Route::post('/asset-categories', [AssetCategoryController::class, 'store']);
        Route::put('/asset-categories/{assetCategory}', [AssetCategoryController::class, 'update']);
        Route::patch('/asset-categories/{assetCategory}', [AssetCategoryController::class, 'update']);
        Route::delete('/asset-categories/{assetCategory}', [AssetCategoryController::class, 'destroy']);
    });

    // --- IT Asset Inventory ---
    // Visibility inside AssetController is automatically scoped by role:
    // - Admin: all assets
    // - Department Officer: department assets
    // - Staff: assets currently assigned to them
    Route::get('/assets', [AssetController::class, 'index']);
    Route::get('/my-assets', [AssetController::class, 'myAssets']);
    Route::get('/assets/{asset}', [AssetController::class, 'show']);
    Route::middleware('role:Admin')->group(function () {
        Route::post('/assets', [AssetController::class, 'store']);
        Route::put('/assets/{asset}', [AssetController::class, 'update']);
        Route::patch('/assets/{asset}', [AssetController::class, 'update']);
        Route::delete('/assets/{asset}', [AssetController::class, 'destroy']);
    });

    // --- Asset Assignments, Returns & Reassignments ---
    // - All authenticated roles can view assignments (scoped to role in controller).
    // - Admin and Department Officers can allocate, return, and reassign assets.
    Route::get('/assignments', [AssetAssignmentController::class, 'index']);
    Route::get('/assignments/{assignment}', [AssetAssignmentController::class, 'show']);
    Route::middleware('role:Admin,Department Officer')->group(function () {
        Route::post('/assignments', [AssetAssignmentController::class, 'store']);
        Route::post('/assignments/{assignment}/return', [AssetAssignmentController::class, 'returnAsset']);
        Route::post('/assignments/{assignment}/reassign', [AssetAssignmentController::class, 'reassign']);
    });

    // --- Maintenance Requests (Fault Reporting) & Official Maintenance Logs ---
    // - Staff, Department Officers, and Admin can report faults and view permitted requests/logs.
    // - Only Admin can update maintenance request records or record official maintenance logs.
    Route::get('/maintenance-requests', [MaintenanceRequestController::class, 'index']);
    Route::post('/maintenance-requests', [MaintenanceRequestController::class, 'store']);
    Route::get('/maintenance-requests/{maintenanceRequest}', [MaintenanceRequestController::class, 'show']);
    Route::get(
        '/maintenance-requests/{maintenanceRequest}/logs',
        [MaintenanceLogController::class, 'index']
    );

    Route::middleware('role:Admin')->group(function () {
        Route::put('/maintenance-requests/{maintenanceRequest}', [MaintenanceRequestController::class, 'update']);
        Route::patch('/maintenance-requests/{maintenanceRequest}', [MaintenanceRequestController::class, 'update']);
        Route::post(
            '/maintenance-requests/{maintenanceRequest}/logs',
            [MaintenanceLogController::class, 'store']
        );
    });

    // --- Asset Requests (New Asset & Replacement Requests) ---
    // - Staff, Department Officers, and Admin can submit and view permitted asset requests.
    // - Only Admin can review and update asset request status and review notes.
    Route::get('/asset-requests', [AssetRequestController::class, 'index']);
    Route::post('/asset-requests', [AssetRequestController::class, 'store']);
    Route::get('/asset-requests/{assetRequest}', [AssetRequestController::class, 'show']);
    Route::middleware('role:Admin')->group(function () {
        Route::put('/asset-requests/{assetRequest}', [AssetRequestController::class, 'update']);
        Route::patch('/asset-requests/{assetRequest}', [AssetRequestController::class, 'update']);
    });

    // --- Missing Asset Incident Reports ---
    // - Staff, Department Officers, and Admin can report missing assets and view permitted reports.
    // - Only Admin can update investigation/resolution status and notes.
    Route::get('/missing-asset-reports', [MissingAssetReportController::class, 'index']);
    Route::post('/missing-asset-reports', [MissingAssetReportController::class, 'store']);
    Route::get('/missing-asset-reports/{missingAssetReport}', [MissingAssetReportController::class, 'show']);
    Route::middleware('role:Admin')->group(function () {
        Route::put('/missing-asset-reports/{missingAssetReport}', [MissingAssetReportController::class, 'update']);
        Route::patch('/missing-asset-reports/{missingAssetReport}', [MissingAssetReportController::class, 'update']);
    });

    // --- System Activity & Audit Logs (Admin only) ---
    Route::middleware('role:Admin')->get('/activity-logs', [ActivityLogController::class, 'index']);
});
