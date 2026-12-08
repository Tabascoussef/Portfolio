<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->boolean('portfolio_admin')->default(false);
        });

        DB::table('users')
            ->where('email', strtolower((string) config('portfolio.admin_email')))
            ->whereNotNull('email_verified_at')
            ->update(['portfolio_admin' => true]);
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn('portfolio_admin');
        });
    }
};
