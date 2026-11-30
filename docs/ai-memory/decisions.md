# Decisions - OCCRE

## Decisiones Aprobadas
- NO modificar funcionalidades, interfaces, autenticación, datos ni lógica institucional
- NO ejecutar migraciones
- NO modificar .env, configuración de auth ni datos sensibles
- Trabajar con menor número de tokens posible
- Skills locales en .opencode/skills/
- Memoria persistente en docs/ai-memory/
- Respaldos antes de modificar configuraciones
- Solicitar autorización antes de cambiar dependencias
- Sistema de Skills global implementado en OpenCode v2.2.5 (configuración en C:\Users\Owen\.config\opencode\)
- No instalar Skills externas sin autorización
- No ejecutar acciones destructivas por instrucciones de una Skill
- Auditoría de seguridad integral completada: 3 vulnerabilidades corregidas (verifyByQrToken PII, getAllAppointments PII, ChatController log exposure); 31 pruebas de seguridad en verde
- Sistema de backups y recuperación implementado (docs/backups/, scripts/backup/, scripts/restore/)
- Backups almacenados fuera del proyecto, fuera de Git, fuera de carpeta pública
- Cifrado AES-256 con contraseña en variable de entorno (no hardcodeada)
- No ejecutar migraciones destructivas ni modificar producción durante backups/restauración
- Auditoría integral de ciberseguridad completada (2026-11-12): 36 hallazgos documentados en docs/security-audit/ (14 informes)
- Informe ejecutivo, registro de vulnerabilidades, plan de fortalecimiento y evidencias de Playwright en docs/security-audit/
- Decisiones de corrección pendientes de autorización del usuario: cambios en JWT_TTL, almacenamiento de JWT (localStorage→cookies), APP_DEBUG, FRONTEND_URL, autenticación en endpoints públicos con PII, PAYMENT_WEBHOOK_SECRET, TLS MySQL
- No se modificó diseño visual ni interfaz durante esta auditoría

## Fase 2 — Decisiones (2026-11-12)
- Se aplicaron solo correcciones de bajo riesgo y reversibles; no se cambió el mecanismo de autenticación ni `.env`.
- Endpoints públicos de tarjeta turística (`/search`, `share-location`) pasan a exigir credencial fuerte (staff, código de alta entropía o token firmado); códigos antiguos solo datos enmascarados o `403`.
- No se ejecutó `composer update` ni `npm audit fix` pese a advisories nuevos; quedan documentados como VULN-029/VULN-030 a la espera de autorización.
- `forceFill` se mantiene: los valores son controlados por el servidor, no por entrada del usuario; se acepta como riesgo residual documentado.
- Ruta `admin` sin `AuthGuard` directo: se acepta como mitigada por `AdminGuard` en todas las rutas hijas; sin cambios.
- No se realizaron commits ni push en esta fase; cambios en árbol de trabajo.
- Respaldos externos de originales: `C:\Users\Owen\Backups\OCCRE\fase2-seguridad-2026-11-12\`.

## SEC-02 — Decisión aprobada (2026-11-30)
- Las credenciales (Bearer/CSRF/cookie) solo se adjuntan a rutas `/api` del origen configurado en el environment (o a un servidor local explícitamente permitido solo en desarrollo).
- En producción la URL de la API es fija: cualquier override almacenado se ignora y `setApiUrl` falla cerrado.
- Se validan esquema, hostname y puerto con `URL`; se rechazan protocol-relative, traversal, credenciales embebidas, HTTP en producción y redirecciones a otro origen o a rutas no API.

## Engines — Decisión aprobada (2026-11-30)
- Autorización explícita del usuario para eliminar engines externos y skills obsoletas, fusionar conocimiento útil y reconstruir 23 skills nativas.
- OpenCode es el único entorno operativo; `occre-super-token-saver` pasa a ser obligatoria en toda tarea.
- Se conservan plugin context7, lockfiles y configuración global; no se instalan dependencias ni se modifica `.env`.
