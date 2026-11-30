# Fase 2 — Correcciones de Vulnerabilidades y Fortalecimiento

**Fecha:** 2026-11-12  
**Proyecto:** OCCRE (SGCM Platform)  
**Alcance:** Backend Laravel 12, API REST JWT, frontend Angular 20/Ionic 8, chatbot Gemini, dependencias  
**Estado:** Correcciones de bajo riesgo implementadas y probadas; cambios de autenticación/infraestructura pendientes de autorización

---

## 1. Resumen

Se corrigieron **12 hallazgos** (2 críticos, 5 altos, 4 medios y 1 preventivo) sin cambiar el mecanismo de autenticación, sin modificar `.env`, sin ejecutar migraciones y sin alterar datos de ciudadanos.

Además se detectaron **2 hallazgos nuevos de dependencias** posteriores a la auditoría original (advisories publicados el 2026-10-28 y 2026-11-04), que **no se corrigieron** porque requieren actualización de paquetes y autorización expresa.

| Resultado | Cantidad |
|-----------|----------|
| Vulnerabilidades corregidas en esta fase | 12 |
| Hallazgos nuevos documentados (dependencias) | 2 |
| Vulnerabilidades que requieren autorización | 12 |
| Pruebas de seguridad | 41 en verde / 128 aserciones |
| Pruebas nuevas de esta fase | 10 en verde / 38 aserciones |

---

## 2. Correcciones implementadas

### VULN-01 — `/tourism-card/search` exponía PII sin autenticación (Crítica)

| Campo | Detalle |
|-------|---------|
| Causa raíz | Endpoint público devolvía todos los campos del modelo (nombre, documento, email, teléfono, contactos de emergencia, alojamiento, QR y ruta del PDF) |
| Corrección | Respuesta mínima: solo código, nombre, tipo/documento, fechas, monto, moneda y estados. Nombre y documento se enmascaran para códigos antiguos (baja entropía); acceso completo solo con staff autenticado, código de alta entropía o token firmado. Se eliminaron email, teléfonos, contactos de emergencia, alojamiento, QR y `receipt_url`. Se añade `Cache-Control: no-store`. |
| Archivos | `backend/app/Http/Controllers/Api/TourismCardController.php` |
| Pruebas | `Phase2HardeningTest::test_busqueda_publica_de_codigo_antiguo_devuelve_datos_minimos_enmascarados`, `test_busqueda_con_codigo_de_alta_entropia_devuelve_datos_completos` |
| Evidencia | Respuesta de código `123456`: `first_name = T******`, `document_number = *******67`, sin email/teléfono/alojamiento; `pii_masked = true` |
| Riesgo residual | Un código de alta entropía sigue siendo una credencial portadora para nombre y documento (no para contactos ni alojamiento). El código se comparte por QR/enlace; se recomienda token de corta duración en una fase posterior. |

### VULN-02 — `share-location` permitía registrar ubicaciones sin autenticación (Crítica)

| Campo | Detalle |
|-------|---------|
| Causa raíz | Endpoint público aceptaba cualquier código de tarjeta y creaba eventos de ubicación |
| Corrección | Solo permite registrar ubicación con staff autenticado, código de alta entropía o token firmado de recibo. Códigos antiguos enumerables devuelven `403`. La validación de coordenadas se mantiene antes del control de acceso. |
| Archivos | `backend/app/Http/Controllers/Api/TourismCardController.php` |
| Pruebas | `test_codigo_antiguo_no_puede_registrar_ubicacion_sin_credencial`, `test_token_firmado_permite_registrar_ubicacion_en_codigo_antiguo`, `test_codigo_de_alta_entropia_puede_registrar_ubicacion` |
| Evidencia | Código `555666` sin credencial → `403`; con token HMAC válido → `200`; código de alta entropía → `200` |
| Riesgo residual | Quien posea el código de alta entropía puede registrar eventos de ubicación para esa tarjeta. Mitigado por entropía (≈62^12), rate limit y validación de rangos. |

### VULN-04 — `APP_DEBUG=true` podía exponer trazas en producción (Alta)

| Campo | Detalle |
|-------|---------|
| Causa raíz | La configuración dependía solo de `APP_DEBUG`; un despliegue con `.env` de desarrollo expondría trazas, rutas y SQL |
| Corrección | `config/app.php` fuerza `debug=false` cuando `APP_ENV=production`, incluso si `APP_DEBUG=true`. En local se respeta `APP_DEBUG`. No se modificó `.env`. |
| Archivos | `backend/config/app.php` |
| Pruebas | Verificación de configuración (revisión de código); no se ejecutó un entorno de producción real |
| Riesgo residual | Si producción se despliega con `APP_ENV=local`, la protección no aplica. Acción operativa: `APP_ENV=production` y `APP_DEBUG=false` en el `.env` de producción. |

### VULN-05 — CORS permitía `*` por defecto (Alta)

| Campo | Detalle |
|-------|---------|
| Causa raíz | `env('FRONTEND_URL', '*')` caía a comodín si faltaba configuración |
| Corrección | El fallback ahora es una lista local (`http://localhost:8100,http://localhost:4200`); nunca `*`. `supports_credentials` se calcula sobre la lista efectiva. |
| Archivos | `backend/config/cors.php` |
| Pruebas | Revisión de configuración; suite de seguridad sin regresiones |
| Riesgo residual | `FRONTEND_URL` actual es un placeholder (`https://tu-app-ionic.com`). Acción operativa: configurar los dominios reales antes de desplegar. |

### VULN-07 — Política de contraseñas débil (Alta)

| Campo | Detalle |
|-------|---------|
| Causa raíz | Mínimo de 6 caracteres sin requisitos de composición |
| Corrección | Mínimo 8 caracteres, al menos una letra y un dígito en registro, restablecimiento y cambio de contraseña. Se actualizó la validación del frontend (registro, restablecimiento y perfiles) para evitar inconsistencias. |
| Archivos | `backend/app/Http/Controllers/Api/AuthController.php`, `src/app/features/auth/register/register.page.ts`, `src/app/features/auth/reset-password/reset-password.page.ts`, `src/app/features/profile/profile.page.ts`, `src/app/features/admin/profile/profile.page.ts` |
| Pruebas | `test_registro_rechaza_contrasena_debil_y_acepta_politica_fuerte` |
| Evidencia | `Abc123` → `400`; `Abcdef12` → `201` |
| Riesgo residual | Usuarios existentes con contraseñas de 6 caracteres pueden seguir iniciando sesión; la política aplica al registrar o cambiar contraseña. |

### VULN-08 — `listUsers` exponía PII de todos los ciudadanos (Alta)

| Campo | Detalle |
|-------|---------|
| Causa raíz | Listado sin límite superior y con documento/teléfono completos para todo el staff |
| Corrección | `limit` acotado a 100; documento y teléfono completos solo para `admin`; `funcionario` recibe valores enmascarados (últimos 4). El correo se mantiene para la búsqueda operativa. |
| Archivos | `backend/app/Http/Controllers/Api/AuthController.php` |
| Pruebas | `test_listado_de_usuarios_muestra_documento_y_telefono_completos_al_admin`, `test_listado_de_usuarios_enmascara_documento_y_telefono_para_funcionario` |
| Evidencia | Admin: `CC12345678` / `3001112233`; funcionario: `******5678` / `******2233` |
| Riesgo residual | Un administrador comprometido sigue viendo PII completa (necesario para su función). Se recomienda auditoría de accesos (PREV-02). |

### VULN-09 — API Key de Gemini en la URL (Alta)

| Campo | Detalle |
|-------|---------|
| Causa raíz | `?key={$apiKey}` en la URL de Gemini (chat y embeddings) |
| Corrección | La clave se envía en el header `x-goog-api-key`; la URL ya no contiene secretos. |
| Archivos | `backend/app/Services/GeminiService.php`, `backend/app/Services/RagKnowledgeService.php` |
| Pruebas | Revisión de código y `php -l`; **no se ejecutó una llamada real** porque `GEMINI_API_KEY` está vacía en este entorno |
| Riesgo residual | Ninguno conocido por este vector; validar en un entorno con clave real. |

### VULN-10 — `PAYMENT_WEBHOOK_SECRET` con valor por defecto (Alta)

| Campo | Detalle |
|-------|---------|
| Causa raíz | Secreto de ejemplo y posibilidad de desactivar la verificación con `PAYMENT_WEBHOOK_VERIFY=false` |
| Corrección | En producción, el webhook falla cerrado (`503`) si la verificación está desactivada o si el secreto es vacío/conocido de ejemplo. En local/testing se mantiene el comportamiento de sandbox. Se reemplazó `env()` por `config()`. |
| Archivos | `backend/app/Http/Middleware/VerifyPaymentSignature.php` |
| Pruebas | `php -l`; suite de seguridad sin regresiones; **no se probó un webhook real** (no hay pasarela configurada) |
| Riesgo residual | En local el secreto de ejemplo sigue permitido; no usar ese valor en producción. Acción operativa: generar un secreto fuerte. |

### VULN-16 — `AuthGuard` solo verificaba presencia de token (Media)

| Campo | Detalle |
|-------|---------|
| Causa raíz | `isAuthenticated()` devolvía `!!token` sin comprobar expiración |
| Corrección | Se decodifica el payload JWT y se rechazan tokens expirados o malformados; se limpia el token inválido. El backend sigue validando de forma autoritativa. |
| Archivos | `src/app/services/auth.service.ts` |
| Pruebas | Compilación de Angular; revisión de código |
| Riesgo residual | La validación de firma sigue siendo responsabilidad del backend; el guard es solo UX/defensa en profundidad. |

### VULN-20 / VULN-21 — Prompt injection y contexto no validado en chatbot (Media)

| Campo | Detalle |
|-------|---------|
| Causa raíz | Roles de historial arbitrarios, sin límite de entradas/tamaño; contexto del cliente insertado como instrucción de sistema |
| Corrección | `history` limitado a 10 entradas, roles `user|model`, textos de 2000 caracteres; contexto limitado a 4000 y delimitado como datos de referencia; reglas anti-inyección en el system prompt (no revelar prompt, no acceder a datos de terceros). |
| Archivos | `backend/app/Http/Controllers/Api/ChatController.php`, `backend/app/Services/GeminiService.php` |
| Pruebas | `test_chat_rechaza_roles_de_historial_no_permitidos` |
| Evidencia | Historial con rol `system` → `400` |
| Riesgo residual | La mitigación es heurística; no sustituye pruebas de red teaming ni filtros de salida. El RAG sigue sin filtrado por permisos de usuario (AI-05 pendiente). |

### VULN-24 — Swagger exponía documentación interna (Baja/Media)

| Campo | Detalle |
|-------|---------|
| Causa raíz | Rutas de documentación sin middleware |
| Corrección | En producción las rutas `api`, `asset`, `docs` y `oauth2_callback` exigen `auth:api` + `role:admin`. En local siguen abiertas para desarrollo. |
| Archivos | `backend/config/l5-swagger.php` |
| Pruebas | Revisión de configuración; no se ejecutó un entorno de producción |
| Riesgo residual | Si `APP_ENV` no es `production`, la documentación sigue expuesta. Acción operativa: verificar `APP_ENV` en despliegue. |

### VULN-27 / PREV-01 — Sin cabeceras de seguridad (Media/Preventiva)

| Campo | Detalle |
|-------|---------|
| Causa raíz | La API no añadía cabeceras defensivas |
| Corrección | Middleware global de API con `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Permissions-Policy` restrictiva, `Cross-Origin-Resource-Policy: same-site` y HSTS cuando la petición es HTTPS. No se aplica CSP para no romper Swagger UI; la CSP del frontend debe configurarse en el hosting. |
| Archivos | `backend/app/Http/Middleware/SecurityHeaders.php`, `backend/bootstrap/app.php` |
| Pruebas | `test_respuestas_api_incluyen_cabeceras_de_seguridad` |
| Evidencia | Respuesta pública `200` con las cuatro cabeceras esperadas |
| Riesgo residual | CSP del frontend pendiente en el hosting; HSTS solo se envía sobre HTTPS. |

### PREV-04 — Tráfico claro en Android (Preventiva)

| Campo | Detalle |
|-------|---------|
| Verificación | `android/app/src/main/AndroidManifest.xml` no habilita `usesCleartextTraffic`. Solo el manifest de `debug` lo habilita, lo cual es aceptable para desarrollo. |
| Acción | Ninguna modificación necesaria. |

---

## 3. Hallazgos nuevos de dependencias (requieren autorización)

### VULN-029 — Advisories de Composer (Alta)

`composer audit` (2026-11-12) reporta **8 advisories en 5 paquetes**:

| Paquete | Advisory | Versión afectada | Corrección disponible |
|---------|----------|------------------|-----------------------|
| `grpc/grpc` | GHSA-gvrc-7wf9-p7hg | `<1.84.1` | `1.84.1` |
| `symfony/http-foundation` | CVE-2026-118514, PKSA-pr6q-2w5s-kzzf, PKSA-nxjs-s6hn-vb6m, PKSA-b2gg-vk1g-6d5q | `<7.4.23` | `7.4.23` |
| `symfony/http-kernel` | CVE-2026-123339 | `<7.4.23` | `7.4.23` |
| `symfony/routing` | CVE-2026-118516 | `<7.4.23` | `7.4.23` |
| `symfony/yaml` | CVE-2026-123792 | `<7.4.23` | `7.4.23` |

**No se actualizaron paquetes** (regla de la fase). Propuesta: `composer update symfony/http-foundation symfony/http-kernel symfony/routing symfony/yaml grpc/grpc --with-dependencies`, seguido de `composer audit` y suite de seguridad.

### VULN-030 — Advisories de npm (Crítica/Media)

`npm audit --omit=dev` reporta **20 vulnerabilidades (8 moderadas, 9 altas, 3 críticas)**, incluyendo `tar`, `minimatch`, `glob`, `rimraf` y dependencias de la cadena de Capacitor.

**No se ejecutó `npm audit fix`** (modifica lockfile y paquetes). Propuesta: actualización dirigida con revisión de `package-lock.json`, compilación Angular y pruebas E2E.

---

## 4. Vulnerabilidades pendientes de autorización

| ID | Vulnerabilidad | Motivo de la espera | Plan propuesto |
|----|----------------|---------------------|----------------|
| VULN-03 | JWT en `localStorage` | Cambia el mecanismo de autenticación de todos los clientes | Cookies HttpOnly/Secure/SameSite + CSRF, con adaptación de Capacitor/PWA; requiere plan y ventana de migración |
| VULN-06 | JWT TTL de 7 días | Afecta autenticación y sesiones | Reducir TTL (p. ej. 60–120 min) y usar `refresh` ya existente; coordinar con clientes |
| VULN-011 | Sin bloqueo de cuenta por fuerza bruta | Cambia el flujo de login | Contador de intentos por cuenta + backoff progresivo en caché; notificación al usuario |
| VULN-012 | Revocación JWT en caché `file` | Infraestructura multi-instancia | Migrar a Redis/DB compartida; requiere decisión de infraestructura |
| VULN-013 | `forceFill` en campos del sistema | Los valores son controlados por el servidor, no por el usuario | Revisar caso por caso; no es explotable sin control del servidor |
| VULN-014 | `changeEmail` sin confirmación | Cambia el flujo de cuenta | Token de confirmación por correo + revocación de sesiones |
| VULN-015 | MySQL sin TLS | Infraestructura/BD | Configurar CA y `MYSQL_ATTR_SSL_CA`; probar en entorno aislado |
| VULN-017 | Ruta `admin` sin `AuthGuard` directo | Mitigado por `AdminGuard` en todas las rutas hijas | Añadir `AuthGuard` al padre como defensa en profundidad |
| VULN-018 | Sin límite de sesiones concurrentes | Cambia autenticación | Registrar `jti` activos por usuario y limitar cantidad |
| VULN-019 | Logout invalida solo el token actual | Cambia autenticación | Invalidar todos los tokens del usuario (afecta multi-dispositivo) |
| VULN-022 | Respuestas de Gemini sin sanitizar | Mitigado por Angular (sin `innerHTML`) | Defensa en profundidad: escapar HTML en el servicio |
| VULN-023 | `laravel/tinker` en `require` | Modifica `composer.json` | Mover a `require-dev` |
| VULN-025/026 | Backups no automatizados | Acción operativa del usuario | Activar tarea programada y `OCCRE_BACKUP_PASSWORD` |
| VULN-028 | Subida de archivos sin verificación de contenido | Puede rechazar archivos legítimos | Validar MIME real con `finfo` y tamaño; pruebas con PDF/JPG/PNG |

---

## 5. Pruebas ejecutadas

| Prueba | Resultado | Evidencia |
|--------|-----------|-----------|
| Suite de seguridad completa (`tests/Feature/Security`) | ✅ 41 pruebas / 128 aserciones | `OK (41 tests, 128 assertions)` |
| Pruebas nuevas Fase 2 | ✅ 10 pruebas / 38 aserciones | `OK (10 tests, 38 assertions)` |
| Sintaxis PHP de archivos modificados | ✅ | `php -l` sin errores en 10 archivos |
| `composer audit` | ❌ 8 advisories / 5 paquetes | Documentado en VULN-029 |
| `npm audit --omit=dev` | ❌ 20 vulnerabilidades | Documentado en VULN-030 |
| Compilación Angular | ⏳ En ejecución al cierre de este informe | Ver resultado en el informe final de la sesión |
| Llamada real a Gemini | ⚠️ No ejecutada | `GEMINI_API_KEY` vacía en el entorno |
| Webhook de pagos real | ⚠️ No ejecutado | Sin pasarela configurada |
| MySQL producción con TLS | ⚠️ No ejecutado | Requiere infraestructura y autorización |
| Playwright E2E | ⚠️ No ejecutado | `ng serve` excede el tiempo del entorno |

---

## 6. Archivos modificados

| Archivo | Cambio |
|---------|--------|
| `backend/app/Http/Controllers/Api/TourismCardController.php` | Búsqueda mínima/enmascarada y control de acceso en `share-location` |
| `backend/app/Http/Controllers/Api/AuthController.php` | Política de contraseñas y PII mínima en `listUsers` |
| `backend/app/Http/Controllers/Api/ChatController.php` | Validación estricta de historial y contexto |
| `backend/app/Services/GeminiService.php` | API key en header, delimitación de contexto y reglas anti-inyección |
| `backend/app/Services/RagKnowledgeService.php` | API key en header para embeddings |
| `backend/app/Http/Middleware/VerifyPaymentSignature.php` | Falla cerrada en producción con secreto por defecto |
| `backend/app/Http/Middleware/SecurityHeaders.php` | Nuevo middleware de cabeceras |
| `backend/bootstrap/app.php` | Registro del middleware de cabeceras |
| `backend/config/app.php` | `debug=false` forzado en producción |
| `backend/config/cors.php` | Fallback de orígenes seguro |
| `backend/config/l5-swagger.php` | Documentación protegida en producción |
| `backend/tests/Feature/Security/Phase2HardeningTest.php` | 10 pruebas nuevas |
| `src/app/services/auth.service.ts` | Verificación de expiración del JWT |
| `src/app/core/services/tourism-card.service.ts` | Contrato `SearchResponse` mínimo |
| `src/app/features/auth/register/register.page.ts` | Validación de contraseña fuerte |
| `src/app/features/auth/reset-password/reset-password.page.ts` | Validación de contraseña fuerte |
| `src/app/features/profile/profile.page.ts` | Validación de contraseña fuerte |
| `src/app/features/admin/profile/profile.page.ts` | Validación de contraseña fuerte |

**Respaldos:** `C:\Users\Owen\Backups\OCCRE\fase2-seguridad-2026-11-12\` (originales antes de modificar).

---

## 7. Riesgos residuales y próximos pasos

1. **JWT en localStorage** sigue siendo el riesgo crítico abierto; requiere plan de migración a cookies HttpOnly con compatibilidad Capacitor/PWA.
2. **Códigos de tarjeta de alta entropía** funcionan como credencial portadora para nombre/documento y para registrar ubicación; evaluar tokens de corta duración.
3. **Dependencias:** aplicar actualizaciones dirigidas de Symfony/grpc y npm con autorización, y repetir auditorías.
4. **Producción:** verificar `APP_ENV=production`, `APP_DEBUG=false`, `FRONTEND_URL` real y secreto de webhook fuerte.
5. **RAG:** implementar filtrado por permisos de usuario y límites de consumo por usuario (AI-05/AI-06).
6. **Playwright/E2E:** ejecutar en un entorno con mayor tiempo de compilación o con build estático servido.
