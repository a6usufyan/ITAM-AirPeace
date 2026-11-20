<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Role;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            [
                'name' => 'Admin',
                'description' => 'Manages the IT asset management system.',
            ],
            [
                'name' => 'Department Officer',
                'description' => 'Manages IT asset assignments within their department.',
            ],
            [
                'name' => 'Staff',
                'description' => 'Views assigned IT assets and reports asset faults.',
            ],
        ];

        foreach ($roles as $role) {
            Role::firstOrCreate(
                ['name' => $role['name']],
                ['description' => $role['description']]
            ); //firstOrCreate() checks whether a record already exists
            //before creating it. This prevents duplicate roles when you//
            //run the seeder more than once.//
        }
    }
}