<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Asset extends Model
{
    use SoftDeletes; //SoftDeletes allows assets to be soft-deleted rather than permanently removed.//

    protected $fillable = [
        'category_id',
        'department_id',
        'asset_tag',
        'name',
        'manufacturer',
        'brand',
        'model',
        'serial_number',
        'condition',
        'status',
        'location',
        'description',
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(AssetCategory::class, 'category_id');
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }

    public function assignments(): HasMany //assignments() retrieves the complete assignment history.//
    {
        return $this->hasMany(AssetAssignment::class);
    }

    public function maintenanceRequests(): HasMany //maintenanceRequests() retrieves all maintenance requests for this asset.//
    {
        return $this->hasMany(MaintenanceRequest::class);
    }

    public function assetRequests(): HasMany
    {
        return $this->hasMany(AssetRequest::class);
    }

    public function missingAssetReports(): HasMany
    {
        return $this->hasMany(MissingAssetReport::class);
    }

    public function activeAssignment()
    {
        return $this->hasOne(AssetAssignment::class)
            ->whereNull('returned_at');
    } 
} //activeAssignment() retrieves the current assignment, if one exists.//