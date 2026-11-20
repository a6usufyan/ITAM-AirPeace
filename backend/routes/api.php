<?php

use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json([
        'success' => true,
        'message' => 'Air Peace ITAM API is running.',
        'application' => 'Air Peace ITAM',
    ]);
});