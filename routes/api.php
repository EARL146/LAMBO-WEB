<?php

use App\Http\Controllers\StudioController;
use App\Http\Controllers\XenditController;
use Illuminate\Support\Facades\Route;

Route::get('/status', [StudioController::class, 'status']);
Route::get('/bootstrap', [StudioController::class, 'bootstrap']);
Route::post('/sync/{collection}', [StudioController::class, 'sync']);
Route::post('/catalog/{type}', [StudioController::class, 'upsertCatalog']);
Route::put('/catalog/{type}/{code}', [StudioController::class, 'upsertCatalog']);
Route::delete('/catalog/{type}/{code}', [StudioController::class, 'deleteCatalog']);
Route::post('/orders/delete-selected', [StudioController::class, 'deleteSelectedOrders']);
Route::delete('/orders/{code}', [StudioController::class, 'deleteOrder']);
Route::delete('/orders', [StudioController::class, 'clearOrders']);
Route::post('/auth', [StudioController::class, 'auth']);

Route::get('/xendit/status', [XenditController::class, 'status']);
Route::post('/xendit/checkout', [XenditController::class, 'checkout']);
Route::post('/xendit/confirm-demo', [XenditController::class, 'confirmDemo']);
Route::get('/xendit/verify/{orderCode}', [XenditController::class, 'verify']);
Route::post('/webhooks/xendit', [XenditController::class, 'webhook']);
