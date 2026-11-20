<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('maintenance_requests', function (Blueprint $table) {
            $table->id();

            $table->foreignId('asset_id')
                ->constrained('assets')
                ->restrictOnDelete();

            $table->foreignId('reported_by') //reported_by identifies who reported the fault//
                ->constrained('users')
                ->restrictOnDelete();

            $table->foreignId('handled_by') //handled_by identifies the Admin responsible for handling the maintenance record.//
                ->nullable()
                ->constrained('users')
                ->restrictOnDelete();

            $table->string('title');
            $table->text('description');

            $table->enum('priority', [
                'low',
                'medium',
                'high',
                'critical',
            ])->default('medium');

            $table->enum('status', [
                'pending',
                'in_progress',
                'resolved',
                'rejected',
                'closed',
            ])->default('pending');

            $table->timestamp('reported_at');
            $table->timestamp('resolved_at')->nullable();

            $table->timestamps();

            $table->index(['asset_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('maintenance_requests');
    }
};