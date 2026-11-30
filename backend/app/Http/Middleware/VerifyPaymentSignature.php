<?php

namespace App\Http\Middleware;

use App\Services\PaymentProvider;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class VerifyPaymentSignature
{
    /**
     * Secretos de ejemplo que nunca deben usarse en producción.
     */
    private const KNOWN_DEFAULT_SECRETS = [
        '',
        'sandbox-webhook-secret-change-me',
        'cambia-este-secreto-hmac',
    ];

    public function __construct(private readonly PaymentProvider $payments)
    {
    }

    /**
     * Verifica la firma HMAC-SHA256 del webhook de pagos.
     * Header esperado: X-Payment-Signature: <hex>
     *
     * En desarrollo se puede desactivar con PAYMENT_WEBHOOK_VERIFY=false.
     * En producción la verificación es obligatoria y el secreto no puede ser
     * el valor de ejemplo: si falta configuración se rechaza el webhook.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $verify = (bool) config('services.payments.verify_signature', true);
        $secret = $this->payments->webhookSecret();
        $usesDefaultSecret = in_array($secret, self::KNOWN_DEFAULT_SECRETS, true);

        if (app()->environment('production') && (! $verify || $usesDefaultSecret)) {
            return response()->json(['error' => 'Verificación de pagos no configurada'], 503);
        }

        if (! $verify) {
            return $next($request);
        }

        $signature = $request->header('X-Payment-Signature');

        if (! $this->payments->verifySignature($request->getContent(), $signature)) {
            return response()->json(['error' => 'Firma de webhook inválida'], 401);
        }

        return $next($request);
    }
}
