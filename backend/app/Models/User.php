<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role_id',
        'department_id',
        'employee_number',
        'is_active',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean', //is_active cast ensures that the database's boolean value is treated as a PHP boolean.//
        ];
    }

    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class);
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }

    public function assignments(): HasMany
{
    return $this->hasMany(AssetAssignment::class);
}

public function assignedAssets(): HasMany
{
    return $this->hasMany(AssetAssignment::class, 'assigned_by');
}

public function reportedMaintenanceRequests(): HasMany
{
    return $this->hasMany(MaintenanceRequest::class, 'reported_by');
}

public function handledMaintenanceRequests(): HasMany
{
    return $this->hasMany(MaintenanceRequest::class, 'handled_by');
}

public function maintenanceLogs(): HasMany
{
    return $this->hasMany(MaintenanceLog::class, 'recorded_by');
}

public function activityLogs(): HasMany
{
    return $this->hasMany(ActivityLog::class);
}

public function assetRequests(): HasMany
{
    return $this->hasMany(AssetRequest::class, 'requested_by');
}

public function reviewedAssetRequests(): HasMany
{
    return $this->hasMany(AssetRequest::class, 'reviewed_by');
}

public function reportedMissingAssetReports(): HasMany
{
    return $this->hasMany(MissingAssetReport::class, 'reported_by');
}

public function handledMissingAssetReports(): HasMany
{
    return $this->hasMany(MissingAssetReport::class, 'handled_by');
}
}