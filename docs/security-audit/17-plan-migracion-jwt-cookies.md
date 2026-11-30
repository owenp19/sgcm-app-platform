# Plan de Migración — JWT en localStorage → Cookies HttpOnly

**Fecha:** 2026-11-12
**Proyecto:** OCCRE (SGCM Platform)
**Vulnerabilidades:** VULN-03 (JWT en `localStorage`), VULN-06 (TTL 7 días), relacionadas VULN-018 (sesiones concurrentes) y VULN-019 (logout global)
**Estado:** PLAN — no implementado. Requiere autorización expresa.
**Riesgo de la migración:** ALTO (afecta autenticación de todos los clientes: web, PWA y app Android/iOS).

---

## 1. Estado actual verificado (evidencia)

| Elemento | Archivo | Hecho |
|---|---|---|
| Emisión del token | `backend/app/Http/Controllers/Api/AuthController.php` (L114, L179) | `login` y `register` devuelven `token` en el cuerpo JSON |
| Renovación | `AuthController::refresh` (L210-223) | Devuelve un `token` nuevo en el cuerpo; `expires_in = JWT_TTL * 60` |
| Cierre de sesión | `AuthController::logout` (L235-244) | `auth('api')->logout()` → blacklist del token actual |
| TTL | `backend/config/jwt.php` L104, L123 | `JWT_TTL` (hoy `10080` = 7 días), `JWT_REFRESH_TTL=20160` |
| Blacklist | `backend/config/jwt.php` L220 | `blacklist_enabled=true` |
| Envío del token | `src/app/interceptors/auth.interceptor.ts` L16-23 | `Authorization: Bearer <token>` en cada petición |
| Almacenamiento | `src/app/services/secure-storage.service.ts` L59-60 | Guarda el token en **Capacitor Preferences y también en `localStorage`** |
| Rutas protegidas | `backend/routes/api.php` | Middleware `auth:api` (jwt-auth, solo lee Bearer) |
| CORS | `backend/config/cors.php` | `allowed_headers = Content-Type, Authorization`; `supports_credentials` dinámico |

**Conclusión:** en web/PWA el token es legible por JavaScript (`localStorage`), por lo que cualquier XSS permite robar la sesión. En la app nativa, `localStorage` del WebView tiene el mismo problema.

---

## 2. Opciones evaluadas

| Opción | Descripción | Ventajas | Inconvenientes | Veredicto |
|---|---|---|---|---|
| **A. Cookies HttpOnly para todos** | El backend setea cookie; el cliente no ve el token | Inmune a XSS; estándar web | Problemático en WebView Capacitor (cookies de terceros/origen); requiere CSRF | Recomendada para web/PWA |
| **B. Bearer + almacenamiento seguro nativo** | Mantener Bearer, mover el token a almacenamiento cifrado del dispositivo | No toca el backend; simple | XSS en web sigue robando el token; no resuelve VULN-03 en PWA | Complementaria para nativo |
| **C. BFF (Backend-for-Frontend)** | Servidor intermedio que guarda la sesión | Máxima seguridad | Nueva infraestructura y despliegue; sobredimensionado | Descartada |

**Recomendación: híbrido A + B.** Cookies HttpOnly para web/PWA y Bearer con almacenamiento seguro para la app nativa, con detección de plataforma en el frontend y modo dual en el backend.

---

## 3. Diseño técnico propuesto

### 3.1 Backend

1. **Modo dual controlado por variable** (`AUTH_COOKIE_MODE`):
   - `off` (actual): solo Bearer.
   - `dual`: setea cookie **y** devuelve `token` en el cuerpo (transición, compatible con clientes antiguos).
   - `on`: setea cookie; el cuerpo ya no incluye `token`.
2. **Cookie de acceso:** `occre_access_token`
   - `HttpOnly`, `Secure` (solo HTTPS), `SameSite=Lax`, `Path=/api`, `Domain` configurable.
   - Valor = JWT emitido por jwt-auth.
3. **Cookie CSRF:** `XSRF-TOKEN` (legible por JS, no HttpOnly) + header `X-XSRF-TOKEN` obligatorio en `POST/PUT/PATCH/DELETE`; validación double-submit.
4. **Middleware `AuthenticateFromCookie`** (nuevo, antes de `auth:api`): si no hay `Authorization: Bearer` y existe la cookie, `auth('api')->setToken($cookie)`.
5. **`login`/`register`/`refresh`:** setean cookie con `Cookie::make(...)`; `refresh` rota el token y la cookie.
6. **`logout`:** invalida el token y borra la cookie (`Cookie::forget`).
7. **CORS:** `supports_credentials=true`, `allowed_headers` debe incluir `X-XSRF-TOKEN` y `X-Requested-With`; **nunca** orígenes `*` con credenciales.
8. **TTL propuesto (VULN-06):** acceso `JWT_TTL=60` (60 min), refresco `JWT_REFRESH_TTL=10080` (7 días) con rotación en cada `refresh`.

### 3.2 Frontend

1. **Detección de plataforma:** `Capacitor.isNativePlatform()`.
2. **Web/PWA:** `withCredentials: true` en `HttpClient`; el interceptor deja de añadir `Authorization` y añade `X-XSRF-TOKEN` leído de la cookie CSRF.
3. **Nativo:** mantiene `Authorization: Bearer` con el token en almacenamiento seguro (idealmente plugin de almacenamiento cifrado; `Preferences` no está cifrado en Android/iOS).
4. **Eliminación progresiva de `localStorage`** para el token (mantener solo datos no sensibles del usuario).
5. **`AuthService.isAuthenticated()`** deja de depender de la existencia del token en web; pasa a un endpoint `GET /api/auth/profile` o a un flag de sesión.

---

## 4. Fases de despliegue (con punto de rollback cada una)

| Fase | Cambio | Rollback |
|---|---|---|
| **0. Preparación** | Crear middleware, cookies, flag `AUTH_COOKIE_MODE=off`; tests en verde | Sin efecto (código dormido) |
| **1. Dual** | `AUTH_COOKIE_MODE=dual`: cookie + token en cuerpo; frontend web usa `withCredentials` pero sigue con Bearer | Volver a `off` |
| **2. Web con cookies** | Frontend web deja de enviar Bearer y usa solo cookie + CSRF | Revertir interceptor y volver a `dual` |
| **3. Nativo** | App nativa mantiene Bearer; validar WebView | Revertir build de la app |
| **4. Cierre** | `AUTH_COOKIE_MODE=on`; retirar `token` del cuerpo y `localStorage` | Volver a `dual` |

Cada fase exige: suite de seguridad en verde + build Angular + prueba manual de login/refresh/logout + Playwright.

---

## 5. Pruebas requeridas

- **PHPUnit (Feature):** login setea cookie con flags correctos; `refresh` rota; `logout` borra; petición sin Bearer pero con cookie autentica; petición con CSRF inválido → 419/403.
- **Regresión:** las 41 pruebas de seguridad actuales deben seguir en verde.
- **Playwright:** login web, navegación protegida, expiración/refresh, logout, recarga de página manteniendo sesión.
- **Manual nativo:** login en Android, cierre y reapertura de la app, expiración.

---

## 6. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Romper clientes existentes | Modo `dual` y flag de reversión inmediata |
| Cookies en WebView Capacitor | Nativo conserva Bearer; cookies solo web/PWA |
| CSRF | Double-submit + `SameSite=Lax` + header obligatorio |
| Sesiones largas | TTL 60 min + refresh rotativo (VULN-06) |
| CORS mal configurado | `supports_credentials` + orígenes explícitos; probar preflight |

---

## 7. Autorización requerida

- [ ] Aprobar el diseño híbrido (cookies web + Bearer nativo).
- [ ] Aprobar `JWT_TTL=60` y `JWT_REFRESH_TTL=10080` con rotación.
- [ ] Aprobar la creación del middleware y del flag `AUTH_COOKIE_MODE`.
- [ ] Definir `FRONTEND_URL` real y dominio de cookie para producción.
- [ ] Confirmar ventana de despliegue y responsable de la app nativa.
