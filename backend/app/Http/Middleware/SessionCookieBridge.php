<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Traduce la cookie de sesión HttpOnly al header Bearer esperado por el guard JWT.
 * El token nunca se expone al JavaScript del navegador.
 */
class SessionCookieBridge
{
    public const COOKIE = 'occre_session';

    public const CSRF_COOKIE = 'occre_csrf';

    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->headers->has('Authorization')) {
            $token = $request->cookies->get(self::COOKIE);

            if (is_string($token) && $token !== '') {
                $request->headers->set('Authorization', 'Bearer '.$token);
            }
        }

        return $next($request);
    }
}
