# Current State - OCCRE

## Estado
- FASE 0: completada (skills, AGENTS.md, opencode.json, memoria persistente).
- FASE 1: auditoría backend/API/MySQL cerrada.
- **FASE 2: correcciones de seguridad aplicadas (2026-11-12)** — 12 hallazgos corregidos (2 críticas, 5 altas, 4 medias, 1 preventiva); suite de seguridad 41 pruebas / 128 aserciones en verde; 10 pruebas nuevas (38 aserciones). Build Angular de producción OK. Detalle en `docs/security-audit/16-fase2-correcciones.md`.
- Pendiente de autorización: TTL JWT, bloqueo por fuerza bruta, caché compartida, confirmación de email, TLS MySQL, límite de sesiones, logout global, `laravel/tinker` a dev y actualización de dependencias (VULN-029/030).
- Entorno: PHP 8.2.12, Composer 2.8.8, Laravel 12.67.0, Angular 20, Ionic 8, Capacitor 8, MySQL.
- BD de pruebas aislada: `occre_test_db` (usuario `occre_test`, privilegios solo sobre esa BD). Tests de seguridad con `DatabaseTransactions` sobre MySQL; suite completa 16 pruebas / 29 aserciones en verde.
- Playwright eliminado del proyecto (2026-11-29): devDependency, `playwright.config.ts`, pruebas/evidencias en `docs/auditoria-visual/playwright/` y MCP en `opencode.json`. Los informes históricos de `docs/security-audit/` conservan su registro original.
- `npm run dev` verificado funcionando: frontend (ng serve, puerto 8100) + backend (php artisan serve, puerto 8000).
- Vulnerabilidades corregidas y con retest: escalada de rol (funcionario→admin), IDOR de citas y documentos, conflicto de interés en `updateStatus`, rate limit en búsqueda pública/QR/health, hash del token de recuperación y eliminación del token en logs, firma HMAC + validación de estado/datos en QR de constancias, mayor entropía en códigos de tarjeta turística y throttle específico en recibo.
- Dependencias remediadas: `composer.lock` actualizado (Laravel 12.70.2, Symfony 7.4.x); `composer audit` sin advisories; `composer install --dry-run` sin cambios.
- PII en recibo turístico: acceso completo solo para staff, código de alta entropía o token HMAC firmado; códigos antiguos devuelven datos enmascarados y sin QR/PDF.
- `/api/health` y `/api/status` redactados: sin host, BD, credenciales, versiones, conteos ni mensajes de excepción.
- JWT: endpoints `refresh`/`logout`, revocación por `iat` tras cambio/restablecimiento de contraseña (`RejectRevokedTokens` + caché).
- `shareLocation`: lat/lon obligatorios y rangos válidos (evita 500 por columnas NOT NULL).
- Suite de seguridad: 31 pruebas en verde (3 archivos nuevos: JWT, health, privacidad de recibo).
- SEC-02 (2026-11-30): allowlist estricta de destinos de API en el interceptor; credenciales solo para `/api` del origen autorizado; HTTP prohibido en producción; override de URL inactivo en producción; redirecciones validadas. 19 pruebas focalizadas en verde, type-check y build OK.
- Roles y seeders (2026-11-30): autorización centralizada en `UserPolicy`; ruta de cambio de roles restringida a administradores; prohibida auto-modificación y degradación de la última cuenta admin. Seeders de demo con opt-in explícito, solo local/testing, credenciales fuertes sin valores por defecto y sin sobrescritura de cuentas/roles. 15 pruebas focales / 31 aserciones y 53 pruebas de seguridad / 162 aserciones en verde.
- Autenticación híbrida (2026-11-30): web/PWA solo cookie HttpOnly/Secure/SameSite=Lax con CSRF y `Cache-Control: no-store`, sin JWT en JSON ni en storage web; nativo envía `X-OCCRE-Client: native`, recibe JWT y lo guarda en SecureStorage; `refreshOnce()` renovó contrato sin exigir token en web. 12 pruebas de sesión / 57 aserciones, 56 pruebas de seguridad / 189 aserciones, `tsc` y build OK.
- Almacenamiento offline (2026-11-30): el service worker solo cachea estáticos y 7 endpoints públicos explícitos; la caché privada usa claves por usuario, la cola admite solo operaciones idempotentes autorizadas y se replaya por HttpClient con CSRF/autenticación; `CacheInterceptor` va antes que `NetworkInterceptor`; cierre/expiración/cambio de cuenta aíslan datos en cuarentena sin borrar pendientes. 13 pruebas `test:offline` y 19 `test:security` en verde; build OK.

## Fase 2 — Correcciones aplicadas (2026-11-12)
- **VULN-01** `/tourism-card/search`: respuesta mínima (sin email, teléfonos, contactos de emergencia, alojamiento, QR ni `receipt_url`); nombre/documento enmascarados para códigos antiguos; acceso completo solo con staff, código de alta entropía o token firmado; `Cache-Control: no-store`.
- **VULN-02** `share-location`: exige staff autenticado, código de alta entropía o token firmado; códigos antiguos → `403`.
- **VULN-04** `config/app.php`: `debug=false` forzado si `APP_ENV=production` (`.env` intacto).
- **VULN-05** `config/cors.php`: fallback local, nunca `*`.
- **VULN-07** contraseñas: mínimo 8 con letra y dígito (backend + 4 pantallas Angular).
- **VULN-08** `listUsers`: `limit` máx. 100; documento/teléfono enmascarados para `funcionario`, completos para `admin`.
- **VULN-09** Gemini: API key en header `x-goog-api-key` (chat y embeddings).
- **VULN-10** `VerifyPaymentSignature`: falla cerrado (`503`) en producción con verificación desactivada o secreto por defecto; usa `config()`.
- **VULN-16** `AuthService.isAuthenticated()`: valida expiración y formato del JWT.
- **VULN-20/21** chatbot: historial máx. 10, roles `user|model`, texto 2000, contexto 4000 delimitado; reglas anti-inyección.
- **VULN-24** Swagger: `auth:api` + `role:admin` en producción.
- **VULN-27/PREV-01** middleware `SecurityHeaders` (nosniff, DENY, no-referrer, Permissions-Policy, CORP, HSTS sobre HTTPS).
- **PREV-04** verificado: manifest Android de release sin `usesCleartextTraffic` (solo debug).
- `forceFill` revisado: valores controlados por el servidor, no por el usuario; sin cambios.
- Respaldos de originales: `C:\Users\Owen\Backups\OCCRE\fase2-seguridad-2026-11-12\`.
- Cambios sin commit (árbol de trabajo).

## Pendiente
- **SEC-01 completada:** JWT en cookies HttpOnly para web/PWA y Bearer nativo con almacenamiento seguro; no requiere nueva autorización.
- **Requiere autorización:** reducción de `JWT_TTL` (VULN-06), bloqueo por fuerza bruta (VULN-011), caché compartida Redis/DB (VULN-012), confirmación de `changeEmail` (VULN-014), TLS MySQL (VULN-015), límite de sesiones concurrentes (VULN-018), logout global (VULN-019), `laravel/tinker` a `require-dev` (VULN-023), validación MIME real de subidas (VULN-028).
- **Dependencias (nuevos advisories):** VULN-029 `composer audit` 8 advisories en 5 paquetes (grpc/grpc, symfony/http-foundation, http-kernel, routing, yaml); VULN-030 `npm audit --omit=dev` 20 vulnerabilidades (3 críticas, 9 altas, 8 moderadas). No se actualizaron.
- **Acciones operativas de despliegue:** `APP_ENV=production`, `APP_DEBUG=false`, `FRONTEND_URL` real (hoy placeholder `https://tu-app-ionic.com`), `PAYMENT_WEBHOOK_SECRET` fuerte, `GEMINI_API_KEY` real (vacía en este entorno).
- QR legacy de constancias: se acepta solo si los datos coinciden con el trámite aprobado/finalizado; residual de replay de bajo riesgo.
- Código de tarjeta de alta entropía: sigue siendo credencial portadora para nombre/documento y registro de ubicación; evaluar token de corta duración.

## Auditoría de seguridad integral (completada - 2026-11-12)
- Corregida previamente: `verifyByQrToken` en TourismCardController ya no expone PII completa; ahora devuelve documento enmascarado (últimos 4 dígitos).
- Corregida previamente: `getAllAppointments` en AppointmentController ya no expone citizenEmail/citizenPhone de todos los ciudadanos.
- Corregida previamente: ChatController ya no loguea `$e->getMessage()` (evita exposición de detalles del proveedor Gemini).
- Pruebas de seguridad previas: 31 tests / 90 aserciones en verde.
- Backups creados antes de modificar: TourismCardController.php, AppointmentController.php, ChatController.php.
- Auditoría integral completada (2026-11-12): 36 hallazgos documentados (3 críticas, 7 altas, 11 medias, 7 bajas, 8 preventivas); 15 vulnerabilidades ya corregidas en historial.
- Informes de auditoría en `docs/security-audit/` (14 documentos).
- Hallazgos críticos pendientes de autorización: exposición PII en `/tourism-card/search`, JWT en localStorage, APP_DEBUG=true.

## Limpieza y optimización (ejecutada - 2026-11-12)
- `.angular/cache/` — Eliminado (caché de compilación Angular, regenerable, ~50-100 MB recuperados)
- `temp-aas/` — Eliminado (directorio temporal, confirmado vacío)
- `storage/framework/cache/data/*` — Limpiado (caché de datos Laravel, regenerable)
- `storage/framework/views/*.php` — Limpiado (vistas Blade compiladas, regenerables)
- `storage/framework/cache/data/.gitignore` — Restaurado (eliminado accidentalmente durante limpieza, recuperado)
- No se tocaron: `.env`, migraciones, datos de ciudadanos, backups reales, Skills, MCP, AGENTS.md, memoria persistente, pruebas de seguridad, archivos lock, `www/`, logs, sesiones de Laravel
- Eliminados adicionalmente: `opencode.json.backup.before-skill-orchestrator`, `package-lock.json.backup.before-concurrently-fix`, `package-lock.json.backup.before-npm-ci`, `package.json.backup.before-concurrently-fix`, `package.json.backup.before-npm-ci`, y los 5 archivos `.backup.before-*` de controladores (backups pre-auditoría innecesarios)

## Sistema de Skills (implementado - Fase 0/1 completo)
- Configuración global en `C:\Users\Owen\.config\opencode\opencode.jsonc` con campos `instructions` y `skills`
- Instrucciones globales persistentes: `C:\Users\Owen\.config\opencode\instructions-skill-orchestrator.md`
- Skill orquestadora global: `C:\Users\Owen\.config\opencode\skills\skill-orchestrator\SKILL.md`
- Skills globales (21): en `C:\Users\Owen\.config\opencode\skills\`
- Skills locales (23): en `.opencode/skills/`; índice en `.opencode/skills/README.md`
- MCP: context7 (plugin instalado); Playwright eliminado del proyecto
- Modelo default sin cambios: `omniroute/openrouter/cohere/north-mini-code:free`
- Proveedores sin cambios: omniroute

## Sistema de Backups y Recuperación (implementado - Fase 8 completo)
- Documentación: `docs/backups/01-05-estructura-almacenamiento, estrategia-backups, proteccion-backups, procedimiento-recuperacion, informe-final`
- Scripts: `scripts/backup/backup-completo.ps1`, `scripts/backup/verificar-integridad.ps1`, `scripts/backup/configurar-tarea-programada.ps1`
- Guía rápida: `scripts/restore/leeme-recuperacion.md`
- Ubicación de backups: `C:\Users\Owen\Backups\OCCRE\` (fuera del proyecto, fuera de Git, fuera de carpeta pública)
- Cifrado: AES-256 con contraseña en variable de entorno `OCCRE_BACKUP_PASSWORD`
- Integridad: SHA-256 por archivo, manifest.json por conjunto
- Automatización: Programador de Tareas Windows (diario 02:00 AM, requiere activación)
- RPO: 24 horas | RTO: 4 horas
- Prueba de restauración: Exitosa (28 tablas restauradas en BD temporal, sin tocar producción)
- Pruebas de seguridad: 31 tests, 90 aserciones, 0 fallos
