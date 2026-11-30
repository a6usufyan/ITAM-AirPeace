<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MissingAssetReport extends Model
{
    protected $fillable = [
        'report_code',
        'asset_id',
        'reported_by',
        'department_id',
        'handled_by',
        'incident_type',
        'last_known_location',
        'last_seen_date',
        'description',
        'evidence_path',
        'declaration_confirmed',
        'status',
        'resolution_notes',
        'reported_at',
        'resolved_at',
    ];

    protected function casts(): array
    {
        return [
            'last_seen_date' => 'date',
            'declaration_confirmed' => 'boolean',
            'reported_at' => 'datetime',
            'resolved_at' => 'datetime',
        ];
    }

    public function asset(): BelongsTo
    {
        return $this->belongsTo(Asset::class);
    }

    public function reporter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reported_by');
    }

    public function department(): BelongsTo
    {
        return $this->belongsTo(Department::class);
    }

    public function handler(): BelongsTo
    {
        return $this->belongsTo(User::class, 'handled_by');
    }
}
