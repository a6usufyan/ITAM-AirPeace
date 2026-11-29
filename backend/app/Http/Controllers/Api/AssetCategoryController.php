<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AssetCategory;
use App\Services\ActivityLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * AssetCategoryController manages IT asset classification categories
 * (e.g., Laptops, Desktop Computers, Monitors, Networking Equipment).
 *
 * Responsibilities by role:
 * - All authenticated users: Can list and view categories.
 * - Admin: Can create, update, and delete categories.
 */
class AssetCategoryController extends Controller
{
    /**
     * List all asset categories with the count of assets in each category.
     */
    public function index(): JsonResponse
    {
        $categories = AssetCategory::query()
            ->withCount('assets')
            ->orderBy('name')
            ->get();

        return response()->json([
            'data' => $categories,
        ]);
    }

    /**
     * Create a new asset category (Admin only).
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:asset_categories,name'],
            'description' => ['nullable', 'string'],
        ]);

        $category = AssetCategory::create($validated);

        ActivityLogger::log(
            'asset_category.created',
            "Created asset category '{$category->name}'.",
            $category
        );

        return response()->json([
            'message' => 'Asset category created successfully.',
            'data' => $category,
        ], 201);
    }

    /**
     * Display a specific asset category with its asset count.
     */
    public function show(AssetCategory $assetCategory): JsonResponse
    {
        $assetCategory->loadCount('assets');

        return response()->json([
            'data' => $assetCategory,
        ]);
    }

    /**
     * Update an existing asset category (Admin only).
     */
    public function update(Request $request, AssetCategory $assetCategory): JsonResponse
    {
        $validated = $request->validate([
            'name' => [
                'sometimes',
                'required',
                'string',
                'max:255',
                Rule::unique('asset_categories', 'name')->ignore($assetCategory->id),
            ],
            'description' => ['nullable', 'string'],
        ]);

        $assetCategory->update($validated);

        ActivityLogger::log(
            'asset_category.updated',
            "Updated asset category '{$assetCategory->name}'.",
            $assetCategory
        );

        return response()->json([
            'message' => 'Asset category updated successfully.',
            'data' => $assetCategory->fresh(),
        ]);
    }

    /**
     * Delete an asset category (Admin only).
     *
     * Checks whether any assets (including soft-deleted ones) reference this
     * category before deleting, honoring the schema's `restrictOnDelete()` constraint.
     */
    public function destroy(AssetCategory $assetCategory): JsonResponse
    {
        $hasAssets = $assetCategory->assets()->withTrashed()->exists();

        if ($hasAssets) {
            return response()->json([
                'message' => 'Cannot delete an asset category that still has IT assets associated with it.',
            ], 422);
        }

        $name = $assetCategory->name;
        $assetCategory->delete();

        ActivityLogger::log(
            'asset_category.deleted',
            "Deleted asset category '{$name}'."
        );

        return response()->json([
            'message' => 'Asset category deleted successfully.',
        ]);
    }
}
