<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void //up() defines what happens when the migration runs.//
    {
        Schema::create('departments', function (Blueprint $table) {
            $table->id(); //Creates an auto-incrementing primary key.//
            $table->string('name')->unique(); //Creates a text column with a defined maximum length.//
            $table->string('code')->unique(); //Prevents duplicate values//
            $table->text('description')->nullable();
            $table->timestamps(); //Creates created_at and updated_at columns.//
        });
    }

    public function down(): void //down() defines how Laravel reverses the migration.//
    {
        Schema::dropIfExists('departments');
    }
};