<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Custom undated task lists (see "Data model: SomedayList" in docs/architecture.md). Synced like tasks.
        Schema::create('someday_lists', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            // Client-owned id: deterministic ('someday-0'..'someday-2') for defaults or UUID v7 for added lists.
            $table->string('list_id', 36);
            // At most 48 characters (validated); extra room for multi-byte encodings.
            $table->string('name', 128);
            $table->string('position', 255);
            $table->boolean('hidden')->default(false);
            // Client-owned timestamps (UTC, millisecond precision).
            $table->dateTime('created_at', 3);
            $table->dateTime('updated_at', 3);
            $table->dateTime('deleted_at', 3)->nullable();
            $table->unsignedBigInteger('version');

            $table->unique(['user_id', 'list_id']);
            $table->index(['user_id', 'version']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('someday_lists');
    }
};
