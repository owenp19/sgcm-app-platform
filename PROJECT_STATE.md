# PROJECT_STATE

## TAREA: Eliminación de Playwright (2026-11-29)
- Problema: Playwright presente como dependencia, configuración E2E, pruebas/evidencias y MCP de OpenCode.
- Archivos modificados: `package.json`, `package-lock.json`, `opencode.json`, `docs/ai-memory/current-state.md`; eliminados `playwright.config.ts` y `docs/auditoria-visual/playwright/`.
- Pruebas: `npm uninstall @playwright/test --ignore-scripts` (3 paquetes removidos); `npm ls @playwright/test --depth=0` → vacío; `Select-String` en package.json/package-lock.json → sin coincidencias; `JSON.parse(opencode.json)` → OK.
- Bloqueadores: ninguno.
- Pendiente: los informes históricos en `docs/security-audit/` y `docs/opencode-instalacion-occre.md` mencionan Playwright como registro de auditoría; no se alteraron. Reinstalar OpenCode para que el MCP eliminado deje de cargarse en la sesión activa.

## TAREA: SEC-01 - Sesiones seguras (2026-11-30)
- Problema: token JWT en `localStorage` y Capacitor Preferences; sin CSRF ni renovación concurrency-safe.
- Solución: cookie `occre_session` HttpOnly/Secure/SameSite=Lax + CSRF double-submit (`X-CSRF-Token`); nativo con Keychain/Keystore vía `@aparajita/capacitor-secure-storage@8.0.1`; refresh single-flight con rotación JWT; logout/cambio de contraseña limpian cookie y storage; purge de almacenamiento legacy.
- Archivos: `backend/app/Http/Controllers/Api/AuthController.php`, `backend/bootstrap/app.php`, `backend/config/cors.php`, nuevos middleware `SessionCookieBridge.php`/`VerifyCookieCsrf.php`; `src/app/services/{auth,secure-storage,notifications}.service.ts`, `src/app/interceptors/auth.interceptor.ts`, `src/app/app.component.ts`, `src/app/features/admin/documents/documents.page.ts`; `package.json`/lock; nuevos archivos nativos generados por `npx cap sync` (android/ios); `backend/tests/Feature/Security/CookieSessionSecurityTest.php`.
- Pruebas: PHP lint OK (5 archivos); `npx tsc --noEmit -p tsconfig.app.json` OK; `npm run build` OK; `php artisan test` 19 pruebas / 49 aserciones en verde (14 seguridad previas + 5 cookies); `npx cap sync` OK.
- Bloqueadores: ninguno.
- Pendiente: prueba manual en navegador con backend HTTPS (cookie Secure) y ejecución de la app nativa para validar Keychain/Keystore; no se hicieron despliegues.

## TAREA: SEC-02 - Allowlist estricta de destinos de API (2026-11-30)
- Problema: el interceptor añadía credenciales a cualquier URL; la URL de la API podía modificarse desde Preferences incluso en producción.
- Solución: política pura `src/app/core/security/api-destination.ts` con allowlist de esquema/host/puerto, bloqueo de HTTP en producción, excepciones solo locales en desarrollo, validación de URL configurable y rechazo de redirecciones externas o a rutas no API. `ApiConfigService` ignora/invalida overrides en producción y usa un origen HTTPS ficticio para rutas relativas en nativo. `AuthInterceptor` adjunta Bearer/CSRF/withCredentials solo a `/api` del origen autorizado y valida `url`, `Location` y `error.url`.
- Archivos: nuevo `src/app/core/security/api-destination.ts`, nuevos `tests/security/api-destination.test.mjs` y `tests/security/.build/` (ignorado); modificados `src/app/interceptors/auth.interceptor.ts`, `src/app/services/api-config.service.ts`, `package.json`, `.gitignore`, `docs/ai-memory/{current-state,decisions,completed-work,pending-work,session-checkpoints}.md` (memoria).
- Pruebas: `npm run test:security` 19/19 en verde; `npx tsc --noEmit -p tsconfig.app.json` OK; `npm run build` OK.
- Bloqueadores: ninguno.
- Pendiente: verificar en dispositivo nativo que las peticiones relativas `/api` siguen resolviéndose con la configuración de Capacitor; no se hicieron despliegues ni commits.
