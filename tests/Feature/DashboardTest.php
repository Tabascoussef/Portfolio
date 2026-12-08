<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('dashboard'));
    $response->assertRedirect(route('login'));
});

test('portfolio administrators can visit the dashboard', function () {
    $user = User::factory()->unverified()->portfolioAdmin()->create();
    $this->actingAs($user);

    $response = $this->get(route('dashboard'));
    $response->assertOk();
});

test('a regular user is redirected to the portfolio from the dashboard', function (): void {
    $account = User::factory()->unverified()->create();

    $this->actingAs($account)->get(route('dashboard'))->assertRedirect(route('home'));
    $this->get(route('portfolio.index'))->assertForbidden();
});

test('login takes a regular user back to the public portfolio', function (): void {
    $account = User::factory()->unverified()->create();

    $this->followingRedirects()->post(route('login.store'), [
        'email' => $account->email,
        'password' => 'password',
    ])->assertInertia(fn (AssertableInertia $page) => $page
        ->component('welcome')
        ->where('auth.canManagePortfolio', false));
});

test('users can open profile and appearance without email verification', function (): void {
    $this->actingAs(User::factory()->unverified()->create());

    $this->get(route('profile.edit'))->assertOk();
    $this->get(route('appearance.edit'))->assertOk();
    $this->get('/email/verify')->assertNotFound();
    $this->post('/email/verification-notification')->assertNotFound();
});
