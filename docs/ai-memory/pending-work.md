# Pending Work - OCCRE

## Almacenamiento offline y privacidad (2026-11-30)
- [x] Service worker sin reglas comodín de API; solo estáticos y endpoints públicos autorizados.
- [x] Caché privada aislada por identidad; sin tokens ni datos sensibles en claves globales.
- [x] Cola restringida a operaciones idempotentes autorizadas, sin fetch directo y con deduplicación.
- [x] Sincronización por HttpClient y orden de interceptores corregido (Cache antes que Network).
- [x] Cierre, expiración, sesión inválida y cambio de cuenta aíslan datos en cuarentena sin pérdida silenciosa.
- [x] 13 pruebas `test:offline`, 19 `test:security`, 56 pruebas PHPUnit de seguridad, `tsc` y build en verde.
- [ ] Verificación manual en dispositivo nativo de la cola con credenciales reales.

## Autenticación híbrida (2026-11-30)
- [x] Web/PWA sin JWT en JSON ni en localStorage/sessionStorage; cookie HttpOnly/Secure/SameSite=Lax y CSRF obligatorio.
- [x] Nativo con `X-OCCRE-Client: native`, JWT en JSON y almacenamiento en SecureStorage.
- [x] Refresh adaptado: cookie en web, Bearer rotado en nativo; logout y revocación verificados.
- [x] Pruebas de sesión 12/12 y suite de seguridad 56/56 en verde; `tsc` y build OK.

## Autorización de roles y seeders (2026-11-30)
- [x] Ruta de cambio de roles restringida a administradores y autorización centralizada en `UserPolicy`.
- [x] Bloqueo de auto-modificación de roles y de degradación de la última cuenta admin.
- [x] Seeders de demo con opt-in explícito, entorno local/testing, credenciales fuertes y sin sobrescritura de roles.
- [x] 7 pruebas nuevas; suites focal y de seguridad completas en verde.

## SEC-02 - Allowlist de destinos (2026-11-30)
- [x] Política pura de validación de esquema/host/puerto y detección de URLs manipuladas.
- [x] Credenciales solo en `/api` del origen autorizado; recursos ajenos sin credenciales.
- [x] HTTP prohibido en producción; excepciones locales solo en desarrollo.
- [x] Override de URL desactivado en producción; validación estricta en desarrollo.
- [x] Rechazo de redirecciones externas o a rutas no API.
- [x] 19 pruebas focalizadas, type-check y build en verde.
- [ ] Verificación manual en dispositivo nativo de rutas relativas `/api`.

## FASE 2 - Correcciones de seguridad aplicadas (2026-11-12)
- [x] VULN-01 `/tourism-card/search` con respuesta mínima y PII enmascarada
- [x] VULN-02 `share-location` con credencial fuerte (staff / alta entropía / token firmado)
- [x] VULN-04 `APP_DEBUG` neutralizado en producción vía `config/app.php`
- [x] VULN-05 CORS sin fallback a `*`
- [x] VULN-07 política de contraseñas fuerte (backend + frontend)
- [x] VULN-08 `listUsers` con límite 100 y PII enmascarada para funcionario
- [x] VULN-09 API key de Gemini en header
- [x] VULN-10 webhook de pagos falla cerrado en producción
- [x] VULN-16 `AuthGuard` valida expiración del JWT
- [x] VULN-20/21 validación y anti-inyección en chatbot
- [x] VULN-24 Swagger protegido en producción
- [x] VULN-27/PREV-01 cabeceras de seguridad en API
- [x] PREV-04 verificado: release Android sin tráfico claro
- [x] Suite de seguridad: 41 pruebas / 128 aserciones en verde; 10 pruebas nuevas
- [x] Build Angular de producción OK

## FASE 2 - Planes preparados (2026-11-12, sin aplicar)
- [x] Plan detallado de migración JWT→cookies: `docs/security-audit/17-plan-migracion-jwt-cookies.md` (híbrido cookies web + Bearer nativo, flag `AUTH_COOKIE_MODE`, CSRF, 5 fases con rollback)
- [x] Plan de remediación de dependencias: `docs/security-audit/18-plan-remediacion-dependencias.md` (Composer dirigido a 7.4.23/1.84.1; Angular 20.3.x + Capacitor 8.4.3 + `npm audit fix`)

## FASE 2 - Pendiente de autorización (no ejecutar sin aprobación)
- [ ] VULN-03 JWT en cookies HttpOnly (plan de migración + CSRF + Capacitor/PWA)
- [ ] VULN-06 reducir `JWT_TTL` (7 días → 60–120 min) usando `refresh`
- [ ] VULN-011 bloqueo/backoff por fuerza bruta en login
- [ ] VULN-012 caché compartida (Redis/DB) para revocación JWT multi-instancia
- [ ] VULN-014 confirmación por correo en `changeEmail`
- [ ] VULN-015 TLS para MySQL
- [ ] VULN-018 límite de sesiones concurrentes
- [ ] VULN-019 logout global (invalidar todos los tokens)
- [ ] VULN-023 mover `laravel/tinker` a `require-dev`
- [ ] VULN-028 validación MIME real de archivos subidos
- [ ] VULN-029 `composer update` dirigido (8 advisories / 5 paquetes)
- [ ] VULN-030 `npm audit fix` dirigido (20 vulnerabilidades)
- [ ] Acciones operativas de despliegue: `APP_ENV=production`, `APP_DEBUG=false`, `FRONTEND_URL` real, `PAYMENT_WEBHOOK_SECRET` fuerte, `GEMINI_API_KEY` real

## FASE 1 - Seguridad (cierre)
- [ ] Autorizar reducción de `JWT_TTL` (hoy 7 días); `refresh`/`logout` ya implementados.
- [ ] Para despliegue multi-instancia, usar caché compartida (Redis/DB) para la revocación JWT.
- [ ] QR legacy de constancias: se acepta solo con datos coincidentes y trámite aprobado/finalizado; revisar si se desea exigir firma en todos los QR futuros.
- [x] Corregir verifyByQrToken exposición PII (TourismCardController)
- [x] Corregir getAllAppointments exposición citizenEmail/citizenPhone (AppointmentController)
- [x] Corregir ChatController exposición de excepción en logs
- [x] Remediación de dependencias: `composer update` aplicado, `composer audit` limpio.
- [x] Mitigación PII en `GET /api/tourism-card/card/{code}/receipt` (token HMAC + enmascarado).
- [x] Restricción de `/api/health` y `/api/status`.
- [x] Revocación JWT tras cambio/restablecimiento de contraseña y endpoints `refresh`/`logout`.
- [x] `shareLocation`: validación obligatoria y rangos de coordenadas.
- [x] Conflicto de interés en `updateStatus` y revisión de `assignRequest`.
- [x] Revisión XSS de anuncios: sin `innerHTML`/`bypassSecurityTrust` en `src/`.

## FASE 1 - Auditoría Integral de Ciberseguridad (COMPLETADA - 2026-11-12)
- [x] Inventario de Skills (global + local)
- [x] Mapa de arquitectura y modelo de amenazas STRIDE
- [x] Auditoría de MySQL (usuarios, privilegios, SQL injection, integridad, auditoría)
- [x] Auditoría de backend Laravel (controladores, middleware, rutas, servicios, configuración)
- [x] Auditoría de autenticación JWT y sesiones
- [x] Auditoría de frontend y aplicación móvil (Angular 20, Ionic 8, Capacitor 8)
- [x] Auditoría de chatbot e IA (Gemini, RAG, OWASP LLM Top 10)
- [x] Auditoría de APIs y conexiones (HTTPS, CORS, cabeceras de seguridad, secretos)
- [x] Auditoría de backups y recuperación (cifrado, integridad, retención, RPO/RTO)
- [x] Auditoría de dependencias (composer, npm, vulnerabilidades)
- [x] Auditoría visual con Playwright (configuración, pruebas, evidencias)
- [x] Registro de vulnerabilidades (36 hallazgos: 3 críticas, 7 altas, 11 medias, 7 bajas, 8 preventivas)
- [x] Plan de fortalecimiento por fases (4 fases, correcciones que requieren autorización identificadas)
- [x] Informes en docs/security-audit/ (14 documentos)
- [ ] Autorizar correcciones críticas pendientes: exposición PII en endpoints públicos, JWT en localStorage, APP_DEBUG=true

## FASE 0 - Completada
- [x] Skills de ciberseguridad, MySQL, UI/UX, Angular/Ionic, testing, rendimiento y memoria

## FASE 1 - Sistema de Skills global OpenCode (COMPLETADO)
- [x] Auditoría de entorno (versión, config, skills, MCP)
- [x] Configuración global de instrucciones y skills en opencode.jsonc
- [x] Creación de instrucciones globales persistentes (instructions-skill-orchestrator.md)
- [x] Creación de skill orquestadora global (skill-orchestrator)
- [x] Verificación: instrucciones globales, skills globales, skills locales, carga de skill real, modelo/proveedores intactos

## FASE 2 - Sistema de Backups y Recuperación (IMPLEMENTADO)
- [x] Auditoría de almacenamiento (MySQL, archivos, configuraciones, claves criptográficas)
- [x] Estrategia de respaldos (diario/semanal/mensual, retención 7d/4s/3m)
- [x] Protección de backups (AES-256, SHA-256, fuera de Git, fuera de carpeta pública)
- [x] Procedimiento de recuperación (RPO 24h, RTO 4h, entorno aislado)
- [x] Prueba de restauración (28 tablas en BD temporal, sin tocar producción)
- [x] Automatización (script PowerShell, configurador Programador de Tareas)
- [x] Pruebas de seguridad (backups fuera de Git/público, scripts sin secretos, 31 tests en verde)
- [ ] Activar variable de entorno OCCRE_BACKUP_PASSWORD y tarea programada (requiere acción del usuario)

## FASE 10 — Reconstrucción de Engines (COMPLETADA 2026-11-30)
- [x] Eliminación de `.opencode/superpowers/`, `.opencode/external/` y skills obsoletas o fusionadas
- [x] Creación de 23 skills OCCRE con formato nativo y validación estructural 23/23
- [x] `AGENTS.md` reescrito e índice `.opencode/skills/README.md`
- [ ] Opcional: versionar `.opencode/` retirando su entrada en `.gitignore` (requiere autorización)
