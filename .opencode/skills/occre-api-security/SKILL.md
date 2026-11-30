---
name: occre-api-security
description: Seguridad de API REST Laravel/OCCRE: JWT y sesiones, autorización por recurso, BOLA/IDOR, mass assignment, rate limiting, CORS, webhooks e idempotencia.
---

# OCCRE API Security

## 1. Nombre
`occre-api-security` — protección de endpoints y sesiones de la API OCCRE.

## 2. Activación
Cambios o revisiones de rutas API, controladores, middleware, policies, Form Requests, API Resources, JWT/cookies, CORS, webhooks o exposición de respuestas.

## 3. Objetivo
Evitar accesos no autorizados, abuso de endpoints y fuga de información sin romper contratos existentes.

## 4. Contexto tecnológico
Laravel 12, PHP 8.2, `routes/api.php`, JWT/cookies HttpOnly, CSRF, CSRF header, Redis/DB según disponibilidad real, API Resources.

## 5. Competencias
- BOLA/IDOR y autorización por recurso con Policies/Gates.
- Mass assignment y control de campos asignables.
- Validación estricta con Form Requests.
- Rate limiting, idempotencia y protección de flujos sensibles.
- CORS, exposición controlada y errores genéricos.
- Webhooks con firma, timestamp y repetición controlada.
- Sesiones JWT/cookies: rotación, revocación y transporte seguro.

## 6. Procedimiento
1. Mapear ruta, método, actor y recurso afectado.
2. Verificar autenticación y autorización en servidor.
3. Revisar validación, campos asignables y serialización de respuesta.
4. Comprobar limitación de consumo y efectos colaterales.
5. Aplicar corrección autorizada con pruebas positivas y negativas.
6. Verificar que no se registran PII ni credenciales en logs.

## 7. Criterios de seguridad
- Ningún ID del cliente determina por sí solo el acceso a un recurso.
- Las respuestas incluyen solo los campos necesarios.
- Los webhooks fallan cerrado si falta firma válida.
- Las operaciones sensibles usan verificaciones del lado servidor.
- Las correcciones autorizadas de autenticación/autorización pueden realizarse; no se prohíben por defecto.

## 8. Validaciones
- Pruebas de actor autorizado, no autorizado y parámetros manipulados.
- Verificación de códigos de estado y cuerpo de error sin detalles internos.
- Revisión de logs y cabeceras de seguridad.

## 9. Restricciones justificadas
- No cambiar el mecanismo de autenticación solo por preferencia estética.
- No probar explotación contra producción sin autorización.
- No introducir paquetes ni servicios no instalados sin aprobación.

## 10. Resultado esperado
Endpoints con autorización demostrable, respuestas mínimas y abuso limitado, con evidencia de pruebas.
