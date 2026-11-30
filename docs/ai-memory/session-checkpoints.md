| HERRAMIENTA | ESTADO | NOTAS |
|---|---|---|
| occre-session-memory/token-efficient/angular/ionic/laravel-expert/mysql-expert/api-security/database-security/design/performance/testing/responsive | FUNCIONALES | Instaladas y configuradas |
| ui-ux-pro-max, frontend-design, web-design-guidelines | PENDIENTE REINICIO | Instaladas |
| superpowers | PENDIENTE REINICIO | Clonado |
| context7 (plugin), playwright-mcp | PENDIENTE REINICIO | En opencode.json |
| owasp-api-security-review, owasp-code-review-security | FUNCIONALES | Adaptadas desde OWASP Secure Agent Playbook |
| trailofbits-c-review, trailofbits-sharp-edges | FUNCIONALES | Adaptadas desde Trail of Bits |
| occre-laravel-security-audit | FUNCIONALES | Creada/adaptada |
| laravel/boost | BLOQUEADO | Sin vendor en backend, requiere composer install + autorización |
| python | BLOQUEADO | No instalado |
| auditoría backend/API/MySQL | CERRADA | 31 pruebas de seguridad en verde |
| Auditoría integral de ciberseguridad OCCRE | COMPLETADA | 2026-11-12: 36 hallazgos (3 críticas, 7 altas, 11 medias, 7 bajas, 8 preventivas); 15 vulnerabilidades previas corregidas; 14 informes en docs/security-audit/; informe ejecutivo, registro de vulnerabilidades, plan de fortalecimiento y evidencias de Playwright generados |
| Sistema de Skills global OpenCode v2.2.5 | IMPLEMENTADO | Config global en C:\Users\Owen\.config\opencode\, instrucciones + skills globales cargadas, skills locales del proyecto detectadas, modelo y proveedores sin cambios |
| Auditoría de seguridad integral | COMPLETADA | 3 vulnerabilidades corregidas (verifyByQrToken PII, getAllAppointments PII, ChatController log exposure); 31 pruebas de seguridad en verde; backups creados |
| Sistema de Backups y Recuperación OCCRE | IMPLEMENTADO | docs/backups/ (5 docs), scripts/backup/ (3 scripts), scripts/restore/ (1 doc). Prueba de restauración exitosa en BD temporal. Pruebas de seguridad 31/31 en verde. |
| composer update (CVEs) | COMPLETADO | `composer audit` sin advisories |
| mitigación PII recibo turístico | COMPLETADO | Token HMAC + enmascarado para códigos antiguos |
| Playwright + pruebas E2E OCCRE | COMPLETADO | Playwright 1.65.0 + Chromium 1254 instalados; playwright.config.ts configurado; 20 pruebas E2E (20/20 pasando) en docs/auditoria-visual/playwright/; 4 capturas de pantalla en docs/auditoria-visual/playwright/screenshots/; MCP ya en opencode.json (no duplicado); `npm run dev` verificado funcionando |

## Checkpoint 2026-10-28
- Verificado: vendor coincide con `composer.lock`; `composer audit` con 12 advisories (7 paquetes).
- Verificado: `occre_test_db` aislada, sin datos reales; tests de seguridad usan transacciones MySQL.
- Corregido con retest: escalada funcionario→admin, IDOR de citas, rate limit público, hash de token de reset (sin log), firma/estado de QR, entropía de códigos turísticos.
- Archivos: `AuthController.php`, `AppointmentController.php`, `CertificateController.php`, `TourismCardController.php`, `routes/api.php`, `tests/Feature/Security/*`.
- Suite completa: 16 passed (29 assertions). Pint aplicado a tests nuevos; controladores conservan estilo previo.

## Checkpoint 2026-10-30
- Recuperado trabajo interrumpido: dependencias ya actualizadas (`composer.lock`), health redactado, JWT refresh/logout + revocación, recibo con token HMAC, shareLocation validado.
- Verificado: `composer audit` sin advisories; `composer install --dry-run` sin cambios.
- Pruebas ejecutadas: `HealthExposureTest` (3), `JwtSessionSecurityTest` (4), `TourismReceiptPrivacyTest` (7), `AuthorizationSecurityTest` (8), `CertificateQrIntegrityTest` (4), `PasswordResetTokenTest` (2), `PublicEndpointProtectionTest` (3) = 31 pruebas, 0 fallos.
- Ajuste de test: `share-location` espera 400 (contrato de validación OCCRE), no 422.
- Siguiente acción exacta: solicitar autorización para reducir `JWT_TTL` (7 días) y, si aplica, caché compartida para revocación.

## Checkpoint 2026-11-12
- Auditoría integral de ciberseguridad completada: 36 hallazgos documentados (3 críticas, 7 altas, 11 medias, 7 bajas, 8 preventivas) en docs/security-audit/ (14 informes)
- Skills verificadas: 24 globales + 37 locales; 9 activadas en esta sesión (security-baseline, laravel-security-audit, database-security, mysql-expert, api-security, angular-expert, ionic-expert, mobile-security, skill-orchestrator)
- No se modificó diseño visual ni interfaz durante la auditoría
- No se ejecutaron operaciones destructivas; no se modificaron datos reales de ciudadanos
- Próximo paso: obtener autorización para correcciones críticas (exposición PII en endpoints públicos, JWT en localStorage, APP_DEBUG=true)

## Checkpoint 2026-11-12 (Limpieza)
- Limpieza de proyecto ejecutada (operaciones autorizadas únicamente)
- `.angular/cache/` eliminado (~50-100 MB recuperados)
- `temp-aas/` eliminado (confirmado vacío)
- `storage/framework/cache/data/*` limpiado (caché Laravel, regenerable)
- `storage/framework/views/*.php` limpiado (vistas compiladas, regenerables)
- `storage/framework/cache/data/.gitignore` restaurado (eliminado accidentalmente, recuperado)
- No se tocaron: .env, migraciones, backups reales, www/, logs, sesiones, dependencias, composer.json, package.json
- Eliminados adicionalmente: todos los archivos `.backup.before-*` (17 archivos): opencode.json.backup.before-skill-orchestrator, package-lock.json.backup.before-concurrently-fix, package-lock.json.backup.before-npm-ci, package.json.backup.before-concurrently-fix, package.json.backup.before-npm-ci, y 5 backups de controladores Laravel
- Validación: archivos principales Angular y rutas API verificados; MySQL no disponible en entorno (preexistente); pruebas de seguridad no ejecutables (timeout phpunit por falta de MySQL)
- Informe de limpieza: docs/security-audit/15-auditoria-limpieza.md

## Checkpoint 2026-11-12 (Playwright E2E)
- Playwright 1.65.0 + Chromium 1254 instalados y verificados (devDependency, ejecutable en AppData\Local\ms-playwright)
- playwright.config.ts en raíz: webServer reutiliza `npm start` (puerto 8100), headless por defecto para E2E, `--headed` para inspección visual manual
- 20 pruebas E2E creadas en docs/auditoria-visual/playwright/ (helpers.ts, navigation.test.ts, forms.test.ts, responsive.test.ts, screenshots.test.ts): 20/20 pasando
- 4 capturas de pantalla en docs/auditoria-visual/playwright/screenshots/ (bienvenida, login, tarjeta-turismo, busqueda-registros)
- MCP de Playwright ya en opencode.json (npx @playwright/mcp@latest, enabled) — no duplicado
- `npm run dev` verificado funcionando (frontend 8100 + backend 8000)
- No se modificó la interfaz gráfica ni lógica institucional

## Checkpoint 2026-11-12 (Fase 2 — Correcciones)
- Skills cargadas: occre-security-baseline, occre-laravel-expert, occre-api-security, occre-database-security, occre-testing-quality, safety-guard, verification-loop, occre-token-efficient.
- 12 hallazgos corregidos: VULN-01, 02, 04, 05, 07, 08, 09, 10, 16, 20/21, 24, 27 (detalle en `docs/security-audit/16-fase2-correcciones.md`).
- Pruebas: `Phase2HardeningTest` 10/10 (38 aserciones); suite `tests/Feature/Security` 41/41 (128 aserciones) re-ejecutada tras el último cambio; `php -l` limpio en 10 archivos; build Angular de producción OK (265 s).
- Respaldos: `C:\Users\Owen\Backups\OCCRE\fase2-seguridad-2026-11-12\` (originales pre-cambio).
- `composer audit`: 8 advisories en 5 paquetes (VULN-029, no aplicado). `npm audit --omit=dev`: 20 vulnerabilidades (VULN-030, no aplicado).
- No se modificó `.env`, autenticación, migraciones ni datos. Sin commits ni push.
- Pendiente: autorización explícita para JWT cookies, TTL, fuerza bruta, TLS MySQL, confirmación de email, sesiones, logout global, tinker y actualización de dependencias.

## Checkpoint 2026-11-30 (SEC-02)
- Skills activadas: `super-ahorro-tokens`, `occre-security-baseline`.
- Política de destinos aislada en `src/app/core/security/api-destination.ts`; interceptor y `ApiConfigService` adaptados sin tocar autenticación ni otros interceptores.
- Allowlist: esquema/host/puerto; HTTP bloqueado en producción; overrides solo locales en desarrollo; redirecciones validadas (`url`, `Location`, `error.url`).
- Pruebas: `npm run test:security` 19/19; `npx tsc --noEmit -p tsconfig.app.json` OK; `npm run build` OK.
- Sin commits, push ni despliegues; pendiente prueba manual nativa de rutas relativas.

## Checkpoint 2026-11-30 (Reconstrucción de entorno OpenCode)
- Skills activadas: `occre-super-token-saver`, `ui-ux-pro-max` (descubrimiento nativo verificado).
- Eliminados: `.opencode/superpowers/`, `.opencode/external/` (3 subcarpetas), 16 skills obsoletas y `design-system`; `occre-laravel-boost-prep` sin dependencia activa de Laravel Boost.
- 23 skills nativas en `.opencode/skills/`: todas con frontmatter válido, nombre = directorio y 10 apartados.
- `AGENTS.md` reescrito para OpenCode exclusivo; `.opencode/skills/README.md` creado como índice.
- Identidad visual conservada; `ui-ux-pro-max` conserva `data/`, `stacks/`, `scripts/`, `tests/`, `fixtures/` y `catalogs/`.
- `opencode.json` sin cambios (plugin context7 legítimo conservado); configuración global intacta.
- Validación: 23/23 estructura PASS; descubrimiento nativo PASS; sin referencias a entornos externos en skills ni `AGENTS.md`.
- `.opencode/` está gitignored: cambios locales, sin commits ni push.
- 2026-11-30: `AGENTS.md` incorpora regla prioritaria de invocación obligatoria de `occre-super-token-saver` antes de cualquier solicitud; ID real descubierto en `.opencode/skills/`, invocación nativa exitosa y configuración sin reglas denegatorias.
- 2026-11-30: primer push autorizado a GitHub: commit `4c15699` con 148 archivos en `origin/main`. GitHub notifica que el repositorio se movió a `https://github.com/owenp19/sgcm-app-platform.git`; el remoto local sigue apuntando a la URL antigua (redirige correctamente).

## Checkpoint 2026-11-30 (Autorización de roles y seeders)
- Skills activadas: `occre-super-token-saver`, `occre-senior-code-engineering`, `occre-security-baseline`, `occre-api-security`, `occre-laravel-engineering`, `occre-testing-quality`.
- `UserPolicy` registrada en `AppServiceProvider`; `updateUserRoles` usa `Gate::authorize` y la ruta quedó restringida a `role:admin`.
- Prohibida auto-modificación de roles y degradación de la última cuenta admin; funcionarios no pueden otorgar roles privilegiados.
- `UserSeeder` exige `OCCRE_SEED_DEMO_USERS=true`, entorno local/testing y credenciales fuertes; usa `firstOrCreate` sin `sync()` y no toca cuentas existentes. `DatabaseSeeder` solo invoca el seeder demo cuando el entorno lo permite.
- Archivos: `backend/app/Policies/UserPolicy.php`, `backend/config/seeding.php`, `backend/app/Providers/AppServiceProvider.php`, `backend/app/Http/Controllers/Api/AuthController.php`, `backend/routes/api.php`, `backend/database/seeders/{DatabaseSeeder,UserSeeder}.php`, `backend/tests/Feature/Security/AuthorizationSecurityTest.php`.
- Verificación: `php -l` en 8 archivos OK; prueba focal 15/15 (31 aserciones); suite `tests/Feature/Security` 53/53 (162 aserciones). Sin migraciones, seeders en producción ni secretos en memoria.

## Checkpoint 2026-11-30 (Autenticación híbrida web/nativa)
- Skills activadas: `occre-super-token-saver`, `occre-senior-code-engineering`, `occre-security-baseline`, `occre-api-security`, `occre-angular-engineering`, `occre-mobile-security`, `occre-testing-quality`.
- Backend: `authResponse()` devuelve JWT solo con `X-OCCRE-Client: native`; web recibe solo cookie HttpOnly/Secure/SameSite=Lax, CSRF y `Cache-Control: no-store`; nativo no recibe cookies de sesión.
- Frontend: interceptor añade el header nativo y mantiene Bearer; `saveSession(user, token?)` no guarda JWT en web; `refreshSession()` espera el token antes de reintentar en nativo y `refreshOnce()` ya no lo exige en web.
- CORS permite `X-OCCRE-Client`. Todos los call sites de `saveSession()` usan el nuevo orden de argumentos.
- Archivos: `AuthController.php`, `config/cors.php`, `auth.service.ts`, `auth.interceptor.ts`, componentes de login/registro/perfil y las dos pruebas de sesión.
- Verificación: `php -l` OK; `tsc --noEmit` OK; pruebas de sesión 12/12 (57 aserciones); suite `tests/Feature/Security` 56/56 (189 aserciones); `npm run build` OK. El archivo legacy `jwt_security_test.php` no es descubierto por PHPUnit y no se modificó.

## Checkpoint 2026-11-30 (Almacenamiento offline y privacidad)
- Skills activadas: `occre-super-token-saver`, `occre-senior-code-engineering`, `occre-security-baseline`, `occre-mobile-security`, `occre-ionic-mobile-ux`, `occre-testing-quality`.
- `ngsw-config.json`: eliminado el grupo `api` comodín; conservados `app`/`assets`; nuevo grupo `public-api` con 7 URLs públicas explícitas y estrategia `freshness`.
- `offline-policy.ts` centraliza la política pura: endpoints públicos, denylist sensible, queueable solo PUT/PATCH explícitos, claves por identidad y dedupe. Sin `Buffer` para funcionar en navegador y Node.
- `OfflineService`: claves privadas `occre_private_cache_u{id}_*`, cola `occre_offline_queue_u{id}` y cuarentena `occre_offline_quarantine_u{id}`; sin `fetch`, sin Authorization; TTL 10 min; `clearCache()` delegado a cuarentena.
- `OfflineSyncService` replaya por `HttpClient` con `X-OCCRE-Offline-Replay` y guardia de concurrencia; `ConnectivityWatcherService` es el único reaccionante a red y se arranca por `APP_INITIALIZER`.
- `NetworkService` ya no inyecta `OfflineService`; `CacheInterceptor` se registra antes que `NetworkInterceptor` y marca el replay para no duplicar encolados.
- `AuthService.clearLocalSession()` y `saveSession()` (cambio de cuenta) llaman a `quarantinePrivateData()`: se borra caché privada y se conserva la cola en cuarentena, con aviso en consola.
- Archivos nuevos: `offline-policy.ts`, `offline-sync.service.ts`, `connectivity-watcher.service.ts`, `tests/security/offline-policy.test.mjs`. Modificados: `ngsw-config.json`, `offline.service.ts`, `cache.interceptor.ts`, `network.interceptor.ts`, `network.service.ts`, `auth.service.ts`, `app.module.ts`, `package.json`.
- Verificación: `tsc --noEmit` OK; `npm run test:offline` 13/13; `npm run test:security` 19/19; PHPUnit `tests/Feature/Security` 56/56 (189 aserciones); `npm run build` OK. Sin migraciones ni secretos.

