<?php

namespace App\Http\Controllers;

use App\Http\Requests\SavePortfolioSectionRequest;
use App\Models\PortfolioSection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use LogicException;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PortfolioContentController extends Controller
{
    public function home(): Response
    {
        return Inertia::render('welcome', [
            'portfolio' => array_map(fn (array $section): array => $section['rows'], $this->sections()),
        ]);
    }

    public function index(): Response
    {
        return Inertia::render('portfolio-editor', ['sections' => $this->sections()]);
    }

    public function update(SavePortfolioSectionRequest $request, string $section): RedirectResponse
    {
        $data = $request->validated();
        $record = PortfolioSection::query()->firstOrCreate(
            ['key' => $section],
            ['rows' => config("portfolio.sections.$section.rows"), 'revision' => 0],
        );

        $saved = PortfolioSection::query()
            ->whereKey($record->getKey())
            ->where('revision', $data['revision'])
            ->update([
                'rows' => json_encode($data['rows'], JSON_THROW_ON_ERROR),
                'revision' => $data['revision'] + 1,
            ]);

        if ($saved === 0) {
            throw ValidationException::withMessages([
                'revision' => 'Bu bo‘lim boshqa oynada yangilangan. Sahifani qayta oching.',
            ]);
        }

        return to_route('portfolio.index');
    }

    public function upload(Request $request): JsonResponse
    {
        $request->validate([
            'image' => ['required', 'image', 'mimes:jpeg,png,webp,gif', 'max:8192'],
        ]);

        $path = $request->file('image')->store('portfolio-media', 'public');
        abort_if($path === false, 500);

        return response()->json(['src' => route('portfolio.image', basename($path), absolute: false)], 201);
    }

    public function image(string $filename): StreamedResponse
    {
        $disk = Storage::disk('public');
        $path = 'portfolio-media/'.$filename;
        abort_unless($disk->exists($path), 404);

        return $disk->response($path, headers: ['X-Content-Type-Options' => 'nosniff']);
    }

    /** @return array<string, array<string, mixed>> */
    private function sections(): array
    {
        $stored = PortfolioSection::query()->get()->keyBy('key');

        $sections = [];

        foreach (config()->array('portfolio.sections') as $key => $definition) {
            if (! is_string($key) || ! is_array($definition)) {
                throw new LogicException('Invalid portfolio section definition.');
            }

            $record = $stored->get($key);

            $rows = $record->rows ?? $definition['rows'];

            if ($record && ($definition['fixed'] ?? false)) {
                $saved = array_column($rows, null, 'id');
                $rows = array_map(
                    fn (array $default): array => [...$default, ...($saved[$default['id']] ?? [])],
                    $definition['rows'],
                );
            }

            $sections[$key] = [...$definition, 'rows' => $rows, 'revision' => $record->revision ?? 0];
        }

        return $sections;
    }
}
