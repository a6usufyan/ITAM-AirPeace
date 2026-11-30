<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('missing_asset_reports', function (Blueprint $table) {
            $table->id();

            $table->string('report_code')->unique();

            $table->foreignId('asset_id')
                ->constrained('assets')
                ->restrictOnDelete();

            $table->foreignId('reported_by')
                ->constrained('users')
                ->restrictOnDelete();

            $table->foreignId('department_id')
                ->nullable()
                ->constrained('departments')
                ->restrictOnDelete();

            $table->foreignId('handled_by')
                ->nullable()
                ->constrained('users')
                ->restrictOnDelete();

            $table->enum('incident_type', [
                'misplaced',
                'lost',
                'suspected_theft',
                'unaccounted_for',
                'other',
            ]);

            $table->string('last_known_location');
            $table->date('last_seen_date');
            $table->text('description');
            $table->string('evidence_path')->nullable();
            $table->boolean('declaration_confirmed')->default(false);

            $table->enum('status', [
                'reported',
                'under_investigation',
                'recovered',
                'confirmed_lost',
                'closed',
            ])->default('reported');

            $table->text('resolution_notes')->nullable();
            $table->timestamp('reported_at');
            $table->timestamp('resolved_at')->nullable();

            $table->timestamps();

            $table->index(['asset_id', 'status']);
            $table->index(['reported_by', 'status']);
            $table->index(['department_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('missing_asset_reports');
    }
};
