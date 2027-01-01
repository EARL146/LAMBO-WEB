<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        foreach (['catalog_services', 'catalog_projects'] as $tbl) {
            if (! Schema::hasTable($tbl)) {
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
    }

    public function down(): void
    {
        Schema::dropIfExists('catalog_projects');
        Schema::dropIfExists('catalog_services');
    }
};
