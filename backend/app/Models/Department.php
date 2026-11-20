<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Department extends Model
{
    protected $fillable = [
        'name',
        'code',
        'description',
    ];

    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    public function assets(): HasMany
    {
        return $this->hasMany(Asset::class);
    } //assets() retrieves assets owned or managed by that department.//

    public function assignments(): HasMany
    {
        return $this->hasMany(AssetAssignment::class);
    } //assignments() retrieves assignment records associated with that department.//
}