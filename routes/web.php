<?php

use App\Http\Controllers\ContactMessageController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\PortfolioContentController;
use Illuminate\Support\Facades\Route;

Route::get('/', [PortfolioContentController::class, 'home'])->name('home');
Route::get('portfolio-media/{filename}', [PortfolioContentController::class, 'image'])
    ->where('filename', '[a-zA-Z0-9]{40}\.(jpg|jpeg|png|webp|gif)')
    ->name('portfolio.image');

Route::post('/contact', [ContactMessageController::class, 'store'])
    ->middleware('throttle:contact')
    ->name('contact.store');

Route::middleware('auth')->group(function (): void {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

    Route::middleware('can:manage-portfolio')->prefix('dashboard/portfolio')->name('portfolio.')->group(function (): void {
        Route::get('/', [PortfolioContentController::class, 'index'])->name('index');
        Route::put('{section}', [PortfolioContentController::class, 'update'])->name('update');
        Route::post('images', [PortfolioContentController::class, 'upload'])->middleware('throttle:20,1')->name('upload');
    });

    Route::patch('dashboard/messages/{contactMessage}/toggle-read', [ContactMessageController::class, 'toggleRead'])
        ->middleware('can:manage-portfolio')->name('messages.toggle-read');

    Route::delete('dashboard/messages/{contactMessage}', [ContactMessageController::class, 'destroy'])
        ->middleware('can:manage-portfolio')->name('messages.destroy');
});

require __DIR__.'/settings.php';
