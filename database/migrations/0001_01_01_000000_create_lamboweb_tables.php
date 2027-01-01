<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $t) {
            $t->id();
            $t->string('name');
            $t->string('email')->unique();
            $t->string('role')->default('customer');
            $t->string('password')->nullable();
            $t->timestamps();
        });

        Schema::create('sessions', function (Blueprint $t) {
            $t->string('id')->primary();
            $t->foreignId('user_id')->nullable()->index();
            $t->string('ip_address', 45)->nullable();
            $t->text('user_agent')->nullable();
            $t->longText('payload');
            $t->integer('last_activity')->index();
        });

        Schema::create('cache', function (Blueprint $t) {
            $t->string('key')->primary();
            $t->mediumText('value');
            $t->integer('expiration')->index();
        });

        Schema::create('orders', function (Blueprint $t) {
            $t->id();
            $t->string('code')->unique();
            $t->string('client_name');
            $t->string('client_email')->nullable();
            $t->string('service');
            $t->string('project_title')->nullable();
            $t->string('budget')->nullable();
            $t->string('status')->default('Pending');
            $t->json('payload');
            $t->timestamps();
        });

        Schema::create('projects', function (Blueprint $t) {
            $t->id();
            $t->string('code')->unique();
            $t->string('name');
            $t->string('service');
            $t->string('client_name')->nullable();
            $t->string('status')->default('Planning');
            $t->unsignedTinyInteger('progress')->default(0);
            $t->json('payload');
            $t->timestamps();
        });

        Schema::create('bank_accounts', function (Blueprint $t) {
            $t->id();
            $t->string('code')->unique();
            $t->string('bank_name');
            $t->string('account_type')->default('Bank Account');
            $t->string('account_name');
            $t->string('account_number');
            $t->string('branch')->nullable();
            $t->boolean('is_primary')->default(false);
            $t->json('payload');
            $t->timestamps();
        });

        Schema::create('payments', function (Blueprint $t) {
            $t->id();
            $t->string('code')->unique();
            $t->string('order_code')->nullable();
            $t->string('customer_name');
            $t->unsignedBigInteger('amount_paid')->default(0);
            $t->string('method')->nullable();
            $t->string('reference_no')->nullable();
            $t->string('status')->default('Paid');
            $t->json('payload');
            $t->timestamps();
        });

        Schema::create('withdrawals', function (Blueprint $t) {
            $t->id();
            $t->string('code')->unique();
            $t->string('bank_name');
            $t->string('account_number');
            $t->unsignedBigInteger('amount')->default(0);
            $t->string('status')->default('Transferred to Bank');
            $t->json('payload');
            $t->timestamps();
        });

        Schema::create('chat_threads', function (Blueprint $t) {
            $t->id();
            $t->string('code')->unique();
            $t->string('customer_name');
            $t->string('customer_email')->nullable();
            $t->json('payload');
            $t->timestamps();
        });

        foreach (['catalog_services', 'catalog_projects'] as $tbl) {
            Schema::create($tbl, function (Blueprint $t) {
                $t->id();
                $t->string('code')->unique();
                $t->string('name');
                $t->string('category');
                $t->string('price')->nullable();
                $t->integer('sort_order')->default(0)->index();
                $t->json('payload');
                $t->timestamps();
            });
        }
    }

    public function down(): void
    {
        foreach (['catalog_projects', 'catalog_services', 'chat_threads', 'withdrawals', 'payments', 'bank_accounts', 'projects', 'orders', 'cache', 'sessions', 'users'] as $tbl) {
            Schema::dropIfExists($tbl);
        }
    }
};
