<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS) Configuration
    |--------------------------------------------------------------------------
    |
    | Here you may configure your settings for cross-origin resource sharing
    | or "CORS". This determines what cross-origin operations may execute
    | in web browsers. You are free to adjust these settings as needed.
    |
    | To learn more: https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS
    |
    */

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],

    'allowed_origins' => array_unique(array_filter(array_merge(
        array_map('trim', explode(',', env('FRONTEND_URL', 'http://localhost:5173'))),
        ['http://localhost:5173', 'http://127.0.0.1:5173']
    ))),

    'allowed_origins_patterns' => [
        '#^https://[a-zA-Z0-9-]+\.ngrok-free\.(app|dev)$#',
        '#^https://[a-zA-Z0-9-]+\.ngrok\.(app|dev|io)$#',
    ],

    'allowed_headers' => [
        'Content-Type',
        'Authorization',
        'X-XSRF-TOKEN',
        'x-xsrf-token',
        'X-CSRF-Token',
        'x-csrf-token',
        'X-Requested-With',
        'Accept',
        'Origin',
        'ngrok-skip-browser-warning',
    ],

    'exposed_headers' => ['Set-Cookie'],

    'max_age' => 86400,

    'supports_credentials' => true,

];
