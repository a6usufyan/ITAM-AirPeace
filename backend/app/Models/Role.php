<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Role extends Model
{
    protected $fillable = [ //$fillable specifies which fields Laravel can populate through mass assignment.//
        'name',
        'description',
    ];

    public function users(): HasMany //users() defines a one-to-many relationship.//
    {
        return $this->hasMany(User::class);
    }
}//One role can belong to many users, but each user has one role.//