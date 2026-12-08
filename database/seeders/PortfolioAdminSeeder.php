<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use InvalidArgumentException;
use SensitiveParameter;

class PortfolioAdminSeeder extends Seeder
{
    public function run(?string $email = null, #[SensitiveParameter] ?string $password = null): void
    {
        $email = strtolower(trim($email ?? (string) getenv('PORTFOLIO_SEED_ADMIN_EMAIL')));
        $password ??= (string) getenv('PORTFOLIO_SEED_ADMIN_PASSWORD');

        if (! filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 12) {
            throw new InvalidArgumentException(
                'Supply a valid PORTFOLIO_SEED_ADMIN_EMAIL and a PORTFOLIO_SEED_ADMIN_PASSWORD of at least 12 characters.',
            );
        }

        DB::transaction(function () use ($email, $password): void {
            $user = User::query()->firstOrCreate(
                ['email' => $email],
                ['name' => 'Super Admin', 'password' => $password],
            );

            if (! Hash::check($password, $user->password)) {
                $user->password = $password;
                $user->setRememberToken(null);

                if (config('session.driver') === 'database') {
                    DB::connection(config('session.connection'))
                        ->table(config('session.table'))
                        ->where('user_id', $user->id)
                        ->delete();
                }
            }

            $user->portfolio_admin = true;
            $user->save();
        });
    }
}
