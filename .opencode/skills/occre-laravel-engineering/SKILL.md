---
name: occre-laravel-engineering
description: Ingeniería Laravel 12/PHP 8.2 para OCCRE: controllers delgados, services, Form Requests, Resources, Policies, Eloquent, jobs, eventos, transacciones y excepciones.
---

# OCCRE Laravel Engineering

## 1. Nombre
`occre-laravel-engineering` — arquitectura y calidad del backend OCCRE.

## 2. Activación
Implementación o revisión de controladores, servicios, requests, resources, policies, middleware, modelos, rutas, excepciones, jobs, eventos o transacciones.

## 3. Objetivo
Mantener un backend coherente, seguro y fácil de verificar sin refactorizaciones gratuitas.

## 4. Contexto tecnológico
Laravel 12, PHP 8.2, Eloquent, API REST en `routes/api.php`, JWT/cookies existentes, MySQL, API Resources y Policies.

## 5. Competencias
- Controllers delgados y Services para lógica de negocio.
- Form Requests para validación y autorización inicial.
- API Resources para controlar exposición de datos.
- Policies/Gates para autorización por recurso.
- Eloquent con relaciones y eager loading consciente.
- Transacciones para escrituras múltiples; Jobs/Events solo si ya existen.
- Manejo centralizado de excepciones y errores uniformes.

## 6. Procedimiento
1. Localizar ruta, controlador y contrato de respuesta existente.
2. Identificar dependencias directas (modelo, service, policy, request).
3. Aplicar cambio mínimo respetando convenciones del proyecto.
4. Agregar o ajustar pruebas focales.
5. Ejecutar `php -l` en archivos tocados y prueba dirigida.
6. Revisar diff y migraciones incrementales si fueran necesarias.

## 7. Criterios de seguridad
- Validar entradas en servidor y autorizar cada recurso.
- No confiar en IDs, roles o campos enviados por el cliente.
- Evitar mass assignment con campos sensibles.
- No registrar PII, secretos ni stack traces en producción.
- Los cambios de autenticación requieren tarea autorizada y pruebas de regresión.

## 8. Validaciones
- Pruebas unitarias/de integración del caso modificado.
- Verificación de respuesta para actor autorizado y no autorizado.
- Revisión de consultas para evitar N+1 evidente.

## 9. Restricciones justificadas
- No reorganizar todo el backend por preferencia personal.
- No ejecutar migraciones productivas ni cambios irreversibles sin autorización.
- No introducir paquetes nuevos sin aprobación.

## 10. Resultado esperado
Código backend consistente, seguro y cubierto por verificación proporcionada.
