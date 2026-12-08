<?php

use App\Models\PortfolioSection;
use App\Models\User;
use Database\Seeders\PortfolioAdminSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia;

test('public portfolio shows the existing defaults on an empty database', function (): void {
    $this->get(route('home'))->assertInertia(fn (AssertableInertia $page) => $page
        ->component('welcome')
        ->has('portfolio.projects', 20)
        ->has('portfolio.gallery', 11)
        ->where('portfolio.gallery.7.id', 'umt-2026-group')
        ->where('portfolio.statistics.2.value', '4.67'));
});

test('only accounts with portfolio administrator access can manage content', function (): void {
    $this->get(route('portfolio.index'))->assertRedirect(route('login'));

    $this->actingAs(User::factory()->unverified()->create(['email' => config('portfolio.admin_email')]))
        ->get(route('portfolio.index'))
        ->assertForbidden();
    $this->put(route('portfolio.update', 'services'), ['revision' => 0, 'rows' => []])
        ->assertForbidden();

    $owner = User::factory()->unverified()->portfolioAdmin()->create();
    $this->actingAs($owner)->get(route('portfolio.index'))
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('portfolio-editor')
            ->has('sections.projects.rows', 20));
});

test('saving a section publishes added, changed and deleted content without affecting other sections', function (): void {
    $section = PortfolioSection::factory()->create([
        'rows' => [
            ['id' => 'keep', 'title' => 'Old'],
            ['id' => 'delete', 'title' => 'Remove'],
        ],
    ]);
    $owner = User::factory()->unverified()->portfolioAdmin()->create();
    $rows = [
        ['id' => 'keep', 'title' => 'Yangilangan', 'titleEn' => 'Updated'],
        ['id' => 'new', 'title' => 'Yangi xizmat', 'titleEn' => 'New service'],
    ];

    $this->actingAs($owner)->put(route('portfolio.update', 'services'), [
        'revision' => 1,
        'rows' => $rows,
    ])->assertRedirect(route('portfolio.index'));

    expect($section->fresh()->rows)->toBe($rows);

    $this->get(route('home'))->assertInertia(fn (AssertableInertia $page) => $page
        ->where('portfolio.services', $rows)
        ->has('portfolio.projects', 20));

    $this->put(route('portfolio.update', 'services'), [
        'revision' => 2,
        'rows' => [],
    ])->assertRedirect(route('portfolio.index'));
    $this->get(route('home'))->assertInertia(fn (AssertableInertia $page) => $page
        ->has('portfolio.services', 0));
});

test('a stale revision cannot overwrite a saved section', function (): void {
    $owner = User::factory()->unverified()->portfolioAdmin()->create();
    $this->actingAs($owner)->put(route('portfolio.update', 'services'), [
        'revision' => 0,
        'rows' => [['id' => 'new', 'title' => 'Saved']],
    ])->assertRedirect(route('portfolio.index'));

    $this->from(route('portfolio.index'))->put(route('portfolio.update', 'services'), [
        'revision' => 0,
        'rows' => [],
    ])->assertSessionHasErrors('revision');

    expect(PortfolioSection::query()->findOrFail('services')->rows)->toBe([
        ['id' => 'new', 'title' => 'Saved'],
    ]);
});

test('gallery validation rejects unsafe image URLs', function (): void {
    $owner = User::factory()->unverified()->portfolioAdmin()->create();
    $this->actingAs($owner)->from(route('portfolio.index'))->put(route('portfolio.update', 'gallery'), [
        'revision' => 0,
        'rows' => [['id' => 'unsafe', 'src' => 'javascript:alert(1)', 'alt' => 'Image']],
    ])->assertSessionHasErrors('rows.0.src');

    $this->assertDatabaseMissing('portfolio_sections', ['key' => 'gallery']);
});

test('the owner can upload a gallery image that can be served publicly', function (): void {
    Storage::fake('public');
    $owner = User::factory()->unverified()->portfolioAdmin()->create();
    $this->actingAs($owner)->postJson(route('portfolio.upload'), [
        'image' => UploadedFile::fake()->image('gallery.png'),
    ])->assertCreated()->assertJsonStructure(['src']);

    $files = Storage::disk('public')->allFiles('portfolio-media');
    expect($files)->toHaveCount(1);
    auth()->logout();

    $this->get(route('portfolio.image', basename($files[0])))->assertOk()
        ->assertHeader('Content-Type', 'image/png');
});

test('an existing account can be granted portfolio access from the console', function (): void {
    $account = User::factory()->unverified()->create();

    $this->artisan('portfolio:grant-admin', ['email' => $account->email])->assertSuccessful();

    $this->actingAs($account->refresh())->get(route('portfolio.index'))->assertOk();
});

test('the administrator can remove and recreate the single profile record', function (): void {
    $owner = User::factory()->unverified()->portfolioAdmin()->create();
    $profile = config('portfolio.sections.profile.rows.0');
    $profile['id'] = 'new-profile';

    $this->actingAs($owner)->put(route('portfolio.update', 'profile'), [
        'revision' => 0,
        'rows' => [],
    ])->assertRedirect(route('portfolio.index'));

    $this->get(route('home'))->assertInertia(fn (AssertableInertia $page) => $page
        ->has('portfolio.profile', 0));

    $this->put(route('portfolio.update', 'profile'), [
        'revision' => 1,
        'rows' => [$profile, [...$profile, 'id' => 'second-profile']],
    ])->assertSessionHasErrors('rows');

    $this->put(route('portfolio.update', 'profile'), [
        'revision' => 1,
        'rows' => [$profile],
    ])->assertRedirect(route('portfolio.index'));

    $this->get(route('home'))->assertInertia(fn (AssertableInertia $page) => $page
        ->has('portfolio.profile', 1)
        ->where('portfolio.profile.0.id', 'new-profile'));
});

test('the portfolio admin seeder provisions one administrator with a hashed password', function (): void {
    $email = 'seeded-admin@example.test';
    $password = 'seeder-test-password_82';
    $seeder = app(PortfolioAdminSeeder::class);

    $seeder->run(strtoupper($email), $password);
    $seeder->run($email, $password);

    $user = User::query()->where('email', $email)->sole();
    expect($user->portfolio_admin)->toBeTrue();
    expect(Hash::check($password, $user->password))->toBeTrue();
    $this->actingAs($user)->get(route('portfolio.index'))->assertOk();
});
