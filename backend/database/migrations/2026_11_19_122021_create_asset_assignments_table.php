<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('asset_assignments', function (Blueprint $table) {
            $table->id();

            $table->foreignId('asset_id')
                ->constrained('assets')
                ->restrictOnDelete();

            $table->foreignId('user_id') //user_id is the employee receiving the asset//
                ->constrained('users')
                ->restrictOnDelete();

            $table->foreignId('assigned_by') //assigned_by is the Department Officer who allocates it.//
                ->constrained('users')
                ->restrictOnDelete();

            $table->foreignId('department_id') //department_id records the department at the time of assignment.//
                ->nullable()
                ->constrained('departments')
                ->restrictOnDelete();

            $table->timestamp('assigned_at');
            $table->timestamp('returned_at')->nullable(); //returned_at is empty while the assignment is active.//

            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['asset_id', 'returned_at']);
            $table->index(['user_id', 'assigned_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('asset_assignments');
    }
};