<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\AssetCategory;

class AssetCategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            'Laptops',
            'Desktop Computers',
            'Monitors',
            'Printers and Scanners',
            'Networking Equipment',
            'Servers',
            'Mobile Devices',
            'Storage Devices',
            'Computer Accessories',
        ];

        foreach ($categories as $category) {
            AssetCategory::firstOrCreate([
                'name' => $category,
            ]);
        }
    }
}