<?php

$frontendUrls = (string) env('FRONTEND_URL', 'http://localhost:8100,http://localhost:4200');
$allowedOrigins = array_values(array_filter(array_map('trim', explode(',', $frontendUrls))));

// Fallback seguro: si no hay configuración válida, solo se permite desarrollo local.
// Nunca se cae a '*' para evitar exponer la API a cualquier origen.
if ($allowedOrigins === []) {
    $allowedOrigins = ['http://localhost:8100'];
}

return [

    /*
    |--------------------------------------------------------------------------
    | CORS — política alineada con el backend Node/Express
    |--------------------------------------------------------------------------
    |
    | FRONTEND_URL puede ser una lista separada por comas:
    | https://app.occre.gov.co,http://localhost:8100
    |
    | El comodín '*' solo debe usarse de forma explícita en pruebas locales.
    |
    */

    'paths' => ['api/*', 'up'],

    'allowed_methods' => ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],

    'allowed_origins' => $allowedOrigins,

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['Content-Type', 'Authorization', 'X-CSRF-Token', 'X-OCCRE-Client'],

    'exposed_headers' => ['X-CSRF-Token'],

    'max_age' => 0,

    'supports_credentials' => ! in_array('*', $allowedOrigins, true),

];
