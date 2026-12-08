<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

class GrantPortfolioAdmin extends Command
{
    protected $signature = 'portfolio:grant-admin {email : Email address of the existing account}';

    protected $description = 'Grant an existing account access to portfolio administration';

    public function handle(): int
    {
        $email = strtolower(trim((string) $this->argument('email')));
        $user = User::query()->where('email', $email)->first();

        if (! $user) {
            $this->error('No existing account matches that email address.');

            return self::FAILURE;
        }

        $user->portfolio_admin = true;
        $user->save();

        $this->info('Portfolio administrator access granted.');

        return self::SUCCESS;
    }
}
