<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Doble submit de CSRF para las peticiones autenticadas por cookie.
 * Las peticiones nativas con Bearer no usan cookies y quedan exentas.
 */
class VerifyCookieCsrf
{
    public function handle(Request $request, Closure $next): Response
    {
        if (in_array($request->method(), ['GET', 'HEAD', 'OPTIONS'], true)) {
            return $next($request);
        }

        // Bearer explícito: cliente nativo, sin cookie de sesión.
        if ($request->headers->has('Authorization')) {
            return $next($request);
        }

        // Sin cookie de sesión no existe sesión que proteger (login/registro).
        if (! $request->cookies->get(SessionCookieBridge::COOKIE)) {
            return $next($request);
        }

        $cookie = $request->cookies->get(SessionCookieBridge::CSRF_COOKIE);
        $header = $request->headers->get('X-CSRF-Token');

        if (! is_string($cookie) || ! is_string($header) || ! hash_equals($cookie, $header)) {
            return response()->json(['error' => 'CSRF inválido'], 403);
        }

        return $next($request);
    }
}
