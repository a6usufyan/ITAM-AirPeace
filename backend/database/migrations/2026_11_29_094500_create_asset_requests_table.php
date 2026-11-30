<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('asset_requests', function (Blueprint $table) {
            $table->id();

            $table->string('request_code')->unique();

            $table->foreignId('requested_by')
                ->constrained('users')
                ->restrictOnDelete();

            $table->foreignId('department_id')
                ->nullable()
                ->constrained('departments')
                ->restrictOnDelete();

            $table->enum('request_type', [
                'new_asset',
                'replacement',
            ])->default('new_asset');

            // Applicable to new asset requests (and optionally derived for replacements).
            $table->foreignId('category_id')
                ->nullable()
                ->constrained('asset_categories')
                ->restrictOnDelete();

            // Applicable to replacement requests (references the asset to be replaced).
            $table->foreignId('asset_id')
                ->nullable()
                ->constrained('assets')
                ->restrictOnDelete();

            $table->text('specification');
            $table->string('request_reason')->nullable();
            $table->text('justification');
            $table->string('evidence_path')->nullable();

            $table->enum('status', [
                'pending',
                'under_review',
                'approved',
                'rejected',
                'fulfilled',
                'closed',
            ])->default('pending');

            $table->foreignId('reviewed_by')
                ->nullable()
                ->constrained('users')
                ->restrictOnDelete();

            $table->text('review_notes')->nullable();
            $table->timestamp('requested_at');
            $table->timestamp('reviewed_at')->nullable();

            $table->timestamps();

            $table->index(['requested_by', 'status']);
            $table->index(['department_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('asset_requests');
    }
};
