# Skills nativas OCCRE / SGCM

Índice breve. Cargar solo las skills necesarias; `occre-super-token-saver` se activa siempre. El detalle está en cada `SKILL.md`.

| Skill | Objetivo | Activación | Tecnologías | Dependencias |
|---|---|---|---|---|
| `occre-super-token-saver` | Contexto, lectura selectiva y verificación mínima | Siempre | OpenCode | Ninguna |
| `occre-session-memory` | Continuidad y checkpoints verificables | Inicio/retomo/fin de tarea | `docs/ai-memory/` | Ninguna |
| `occre-security-baseline` | Seguridad por diseño y OWASP/ASVS | Revisión de seguridad | Todo el stack | Ninguna |
| `occre-api-security` | Protección de endpoints y sesiones | Rutas, controladores, middleware | Laravel 12, JWT | Ninguna |
| `occre-mobile-security` | Cliente móvil, almacenamiento y WebView | Capacitor, plugins, permisos | Capacitor 8, Android/iOS | Ninguna |
| `occre-file-security` | Carga, descarga y expedientes | Archivos y documentos | Laravel, storage privado | Ninguna |
| `occre-database-security` | Privilegios, PII, cifrado y auditoría | Esquema, credenciales, PII | MySQL | Ninguna |
| `occre-dependency-security` | Cadena de suministro y actualizaciones | Advisories, lockfiles | npm, Composer | Auditorías del entorno |
| `occre-http-deployment-security` | HTTPS, headers y despliegue | Publicación, CORS, `.htaccess` | Hostinger, SFTP | Ninguna |
| `occre-laravel-engineering` | Backend limpio y verificable | Controladores, services, Eloquent | Laravel 12, PHP 8.2 | Ninguna |
| `occre-mysql-engineering` | Esquema, índices y consultas | Consultas lentas, EXPLAIN | MySQL | Ninguna |
| `occre-api-performance` | Paginación, N+1 y payload | Endpoints lentos | Laravel, Eloquent | Ninguna |
| `occre-scalability-operations` | Colas, caché y observabilidad | Escalabilidad y workers | Laravel, MySQL | Verificar servicios reales |
| `occre-backup-recovery` | Respaldos cifrados y restauración | Backups, RPO/RTO, simulacros | MySQL, `scripts/` | Variables de entorno |
| `occre-load-testing` | Concurrencia, latencia y estrés | Pruebas de carga | Entorno aislado | k6 (propuesto, no instalado) |
| `occre-angular-engineering` | Componentes, rutas y tipado | Frontend Angular | Angular 20, TS 5.9 | Ninguna |
| `occre-ionic-mobile-ux` | Navegación y responsive Ionic | Pantallas y dispositivos | Ionic 8, Capacitor 8 | Ninguna |
| `occre-design-system` | Tokens, colores e identidad | Diseño visual y estados | CSS, Ionicons | Ninguna |
| `ui-ux-pro-max` | Patrones UI/UX locales | Análisis de interfaz | Angular/Ionic, `data/` | Python no instalado |
| `occre-frontend-performance` | Bundle, change detection y carga | Rendimiento frontend | Angular, Ionic | Ninguna |
| `occre-testing-quality` | TDD, debugging y evidencia | Cambios, bugs, cierre | PHPUnit, Node | Herramientas ya instaladas |
| `occre-accessibility-testing` | WCAG 2.2 AA práctico | Revisión de pantallas | Angular, Ionic | Ninguna |
| `occre-seo-public` | SEO sin indexar datos privados | Metadatos y rutas públicas | Angular, Ionic | Ninguna |
