<?php

namespace Database\Seeders;

use App\Models\PortfolioSection;
use Illuminate\Database\Seeder;

class PortfolioSectionSeeder extends Seeder
{
    public function run(): void
    {
        foreach (config('portfolio.sections') as $key => $definition) {
            PortfolioSection::query()->firstOrCreate(
                ['key' => $key],
                ['rows' => $definition['rows'], 'revision' => 0],
            );
        }
    }
}
