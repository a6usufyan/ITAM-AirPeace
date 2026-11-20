<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('assets', function (Blueprint $table) {
            $table->id();

            $table->foreignId('category_id')
                ->constrained('asset_categories')
                ->restrictOnDelete();

            $table->foreignId('department_id')
                ->nullable()
                ->constrained('departments')
                ->restrictOnDelete();

            $table->string('asset_tag')->unique();
            $table->string('name');
            $table->string('manufacturer')->nullable();
            $table->string('brand')->nullable();
            $table->string('model')->nullable();
            $table->string('serial_number')->nullable()->unique();

            $table->enum('condition', [
                'new',
                'good',
                'fair',
                'damaged',
                'poor',
            ])->default('good'); //condition describes the physical state of an asset//

            $table->enum('status', [
                'available',
                'assigned',
                'under_maintenance',
                'retired',
                'disposed',
            ])->default('available'); //status describes its operational or administrative state.//

            $table->string('location')->nullable();
            $table->text('description')->nullable();

            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('assets');
    }
};