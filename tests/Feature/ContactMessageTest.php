<?php

use App\Models\ContactMessage;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guests can submit a valid contact message', function () {
    $payload = [
        'name' => 'Ali Valiyev',
        'email' => 'ali@example.com',
        'subject' => 'Loyiha taklifi',
        'message' => 'Salom Yusuf, yangi Laravel loyiha bo‘yicha gaplashmoqchi edim.',
    ];

    $response = $this->from(route('home'))->post(route('contact.store'), $payload);

    $response->assertRedirect(route('home'));
    $response->assertSessionHasNoErrors();
    $this->assertDatabaseHas('contact_messages', [
        'name' => 'Ali Valiyev',
        'email' => 'ali@example.com',
        'subject' => 'Loyiha taklifi',
        'read_at' => null,
    ]);
});

test('guests can submit a contact message without a subject', function () {
    $payload = [
        'name' => 'Madina Karimova',
        'email' => 'madina@example.com',
        'message' => 'Portfolio saytingiz juda yoqdi, bog‘lanishni xohlayman.',
    ];

    $response = $this->from(route('home'))->post(route('contact.store'), $payload);

    $response->assertRedirect(route('home'));
    $response->assertSessionHasNoErrors();
    $this->assertDatabaseHas('contact_messages', [
        'name' => 'Madina Karimova',
        'email' => 'madina@example.com',
        'subject' => null,
    ]);
});

test('contact submission fails validation when required fields are empty', function () {
    $response = $this->from(route('home'))->post(route('contact.store'), []);

    $response->assertRedirect(route('home'));
    $response->assertSessionHasErrors([
        'name' => 'Ismingizni kiriting.',
        'email' => 'Email manzilingizni kiriting.',
        'message' => 'Xabar matnini kiriting.',
    ]);
    $this->assertDatabaseCount('contact_messages', 0);
});

test('contact submission validates email format and minimum message length', function () {
    $response = $this->from(route('home'))->post(route('contact.store'), [
        'name' => 'Al',
        'email' => 'not-an-email',
        'message' => 'Qisqa',
    ]);

    $response->assertRedirect(route('home'));
    $response->assertSessionHasErrors([
        'email' => 'To‘g‘ri email manzil kiriting.',
        'message' => 'Xabar kamida 10 ta belgidan iborat bo‘lishi kerak.',
    ]);
    $this->assertDatabaseCount('contact_messages', 0);
});

test('contact submission is rate limited after five requests per minute', function () {
    $payload = [
        'name' => 'Spam Tester',
        'email' => 'spam@example.com',
        'message' => 'Bu rate limit tekshiruvi uchun test xabari.',
    ];

    for ($i = 0; $i < 5; $i++) {
        $this->post(route('contact.store'), $payload)->assertRedirect();
    }

    $this->post(route('contact.store'), $payload)->assertTooManyRequests();
    $this->assertDatabaseCount('contact_messages', 5);
});

test('portfolio administrators see contact messages and counts on the dashboard', function () {
    $user = User::factory()->portfolioAdmin()->create();
    ContactMessage::factory()->count(2)->create();
    ContactMessage::factory()->read()->create();

    $response = $this->actingAs($user)->get(route('dashboard'));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('dashboard')
        ->has('messages', 3)
        ->where('stats.total', 3)
        ->where('stats.unread', 2)
    );
});

test('portfolio administrators can toggle read status of a contact message', function () {
    $user = User::factory()->portfolioAdmin()->create();
    $message = ContactMessage::factory()->create();

    $this->actingAs($user)
        ->from(route('dashboard'))
        ->patch(route('messages.toggle-read', $message))
        ->assertRedirect(route('dashboard'));

    expect($message->fresh()?->read_at)->not->toBeNull();

    $this->actingAs($user)
        ->from(route('dashboard'))
        ->patch(route('messages.toggle-read', $message))
        ->assertRedirect(route('dashboard'));

    expect($message->fresh()?->read_at)->toBeNull();
});

test('portfolio administrators can delete a contact message', function () {
    $user = User::factory()->portfolioAdmin()->create();
    $message = ContactMessage::factory()->create();

    $response = $this->actingAs($user)
        ->from(route('dashboard'))
        ->delete(route('messages.destroy', $message));

    $response->assertRedirect(route('dashboard'));
    $this->assertModelMissing($message);
});

test('guests cannot toggle or delete contact messages', function () {
    $message = ContactMessage::factory()->create();

    $this->patch(route('messages.toggle-read', $message))
        ->assertRedirect(route('login'));

    $this->delete(route('messages.destroy', $message))
        ->assertRedirect(route('login'));

    $this->assertModelExists($message);
});

test('a regular account cannot see or change private contact messages', function (): void {
    $account = User::factory()->unverified()->create();
    $message = ContactMessage::factory()->create();

    $this->actingAs($account)->get(route('dashboard'))->assertRedirect(route('home'));
    $this->patch(route('messages.toggle-read', $message))->assertForbidden();
    $this->delete(route('messages.destroy', $message))->assertForbidden();
});
