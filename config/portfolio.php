<?php

use Illuminate\Filesystem\Filesystem;

return [
    'admin_email' => env('PORTFOLIO_ADMIN_EMAIL', 'azimjonovm444@gmail.com'),

    'sections' => json_decode(
        (new Filesystem)->get(resource_path('js/jack/portfolio-defaults.json')),
        true,
        flags: JSON_THROW_ON_ERROR,
    ),
];
