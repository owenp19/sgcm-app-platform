# AGENTS.md — OCCRE / SGCM

Este proyecto se desarrolla y verifica exclusivamente con **OpenCode**. No se asume ningún otro entorno de agente.

## Regla prioritaria y obligatoria: SUPER AHORRO DE TOKENS
Esta regla prevalece sobre cualquier otra instrucción operativa del proyecto.

- **ANTES** de atender cualquier solicitud del usuario —programación, análisis, preguntas, documentación, seguridad, diseño o mantenimiento— identificar e invocar mediante la herramienta nativa `skill` de OpenCode el skill existente de SUPER AHORRO DE TOKENS.
- El ID real en este proyecto es `occre-super-token-saver`, declarado en `.opencode/skills/occre-super-token-saver/SKILL.md`. Descubrirlo en `.opencode/skills/`; no inventar otro nombre ni crear un skill equivalente.
- Cargar sus instrucciones completas y aplicarlas durante toda la solicitud.
- Solo después de esa carga activar las skills especializadas estrictamente necesarias.
- Verificar que la configuración de OpenCode permite invocarlo, sin reglas que lo denieguen. Si la herramienta `skill` falla, no afirmar que fue activado: detener la tarea y corregir el bloqueo.
- No copiar el contenido completo del skill en este archivo; aquí solo se referencian su ID y su ubicación.

## Arranque obligatorio
1. Activar `occre-super-token-saver` antes de cualquier tarea. Define cómo leer, buscar y verificar; no sustituye a las skills especializadas.
2. Consultar `docs/ai-memory/current-state.md` y `PROJECT_STATE.md` únicamente cuando sean relevantes. Ampliar otra memoria solo si la tarea lo exige.
3. Identificar los archivos necesarios, delimitar los cambios permitidos y establecer la validación prevista.
4. Evitar lecturas completas, auditorías generales y verificaciones redundantes.

## Stack real
- Frontend: Angular 20, TypeScript 5.9, Ionic 8, Capacitor 8.
- Backend: Laravel 12, PHP 8.2.
- Datos: MySQL con migraciones incrementales.
- API: REST con JWT y cookies HttpOnly ya existentes.
- Plataformas: web, Android, iOS y PWA.

## Skills bajo demanda
Consultar `.opencode/skills/README.md` cuando sea necesario descubrir o verificar skills. Cargar solo las necesarias; nunca todas a la vez.

| Intención | Skill |
|---|---|
| Ahorro de contexto (siempre) | `occre-super-token-saver` |
| Desarrollo profesional | `occre-senior-code-engineering` |
| Limpieza de código y archivos | `occre-dead-code-cleanup` |
| Continuidad y memoria | `occre-session-memory` |
| Seguridad general | `occre-security-baseline` |
| API y endpoints | `occre-api-security`, `occre-api-performance` |
| Backend Laravel | `occre-laravel-engineering` |
| MySQL y consultas | `occre-mysql-engineering`, `occre-database-security` |
| Frontend Angular | `occre-angular-engineering`, `occre-frontend-performance` |
| Ionic y móvil | `occre-ionic-mobile-ux`, `occre-mobile-security` |
| Archivos y documentos | `occre-file-security` |
| Dependencias | `occre-dependency-security` |
| Despliegue y HTTPS | `occre-http-deployment-security` |
| Escalabilidad y colas | `occre-scalability-operations` |
| Respaldos y recuperación | `occre-backup-recovery` |
| Pruebas de carga | `occre-load-testing` |
| Diseño visual | `occre-design-system`, `ui-ux-pro-max` |
| Pruebas y verificación | `occre-testing-quality` |
| Accesibilidad | `occre-accessibility-testing` |
| SEO de páginas públicas | `occre-seo-public` |

## Seguridad por diseño
- Toda entrada del cliente es no confiable: validar y autorizar en servidor.
- Autorización por recurso; nunca confiar solo en IDs ni en ocultar la interfaz.
- Secretos fuera del código, los logs y la memoria; credenciales en almacenamiento seguro.
- Mínimo privilegio y cifrado para datos y respaldos.
- Las correcciones de autenticación o permisos se permiten dentro de una tarea autorizada y requieren pruebas de regresión.

## Protección de datos
- No guardar secretos, `.env`, tokens ni datos personales en memoria, informes ni logs.
- Expedientes, paneles y contenido privado nunca se indexan ni se sirven por URL directa.
- Operaciones destructivas o sobre datos reales: autorización expresa y entorno aislado.

## Cambios y verificaciones
- Leer antes de editar; modificar solo lo necesario.
- Migraciones incrementales y reversibles; no ejecutar migraciones productivas sin aprobación.
- Verificación mínima suficiente: type-check, lint, build o prueba focal según el cambio.
- Informar solo resultados ejecutados: comando, salida y limitación.

## Identidad visual
Azul `#1D72B5`, naranja `#F39218`, azul oscuro `#071A2F`; Oswald y Roboto; colores sólidos sin gradientes; Ionicons. No introducir shadcn, Radix ni Tailwind.

Conservar el theme, las tipografías, las variables visuales y las bibliotecas de iconos existentes. UI UX Pro Max debe mejorar la interfaz sin sustituir la identidad visual de OCCRE. Cualquier cambio en estos elementos requiere autorización expresa.

## Control de alcance y checkpoints
- No instalar dependencias, ejecutar migraciones ni modificar configuración global sin autorización.
- No recorrer `node_modules`, `vendor` ni binarios sin evidencia que lo justifique.
- No repetir auditorías ya documentadas; reutilizar resultados verificados.
- No cargar skills que no correspondan a la solicitud.
- No duplicar instrucciones entre AGENTS.md y las skills.
- Priorizar búsquedas específicas y lectura de fragmentos.
- No generar informes extensos para tareas sencillas.
- Versionar `.opencode/skills/` en GitHub, incluyendo sus scripts y archivos de referencia, para conservar las herramientas entre computadores.
- Al finalizar tareas significativas: actualizar `current-state.md`, `session-checkpoints.md` y `completed-work.md`/`pending-work.md`. Registrar en `decisions.md` solo decisiones aprobadas.
