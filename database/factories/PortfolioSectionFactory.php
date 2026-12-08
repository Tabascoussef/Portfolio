<?php

namespace Database\Factories;

use App\Models\PortfolioSection;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<PortfolioSection> */
class PortfolioSectionFactory extends Factory
{
    /** @return array<string, mixed> */
    public function definition(): array
    {
        return [
            'key' => 'services',
            'rows' => [['id' => '1', 'title' => 'Dasturiy ta’minot', 'titleEn' => 'Software']],
            'revision' => 1,
        ];
    }
}
