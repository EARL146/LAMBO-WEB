<?php

use App\Http\Controllers\StudioController;
use Illuminate\Support\Facades\Route;

Route::get('/', [StudioController::class, 'index']);
Route::get('/{section}', [StudioController::class, 'section'])
    ->whereIn('section', ['admin', 'dashboard', 'portal', 'about', 'page', 'projects', 'contact']);
