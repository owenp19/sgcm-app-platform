<?php

return [
    /*
     * Los datos de demostración nunca se crean de forma automática.
     * Habilitarlos exige OCCRE_SEED_DEMO_USERS=true y credenciales fuertes
     * explícitas en el entorno; nunca se usa una contraseña por defecto.
     */
    'demo' => [
        'enabled' => env('OCCRE_SEED_DEMO_USERS', false),
        'environments' => ['local', 'testing'],
        'ciudadano' => [
            'email' => env('SEED_EMAIL'),
            'first_name' => env('SEED_FIRST_NAME', 'Demo'),
            'last_name' => env('SEED_LAST_NAME', 'Usuario'),
            'password' => env('SEED_PASSWORD'),
        ],
        'funcionario' => [
            'email' => env('SEED_FUNCIONARIO_EMAIL'),
            'first_name' => env('SEED_FUNCIONARIO_FIRST_NAME', 'Demo'),
            'last_name' => env('SEED_FUNCIONARIO_LAST_NAME', 'Funcionario'),
            'password' => env('SEED_FUNCIONARIO_PASSWORD'),
        ],
    ],
];
