---
name: occre-scalability-operations
description: Escalabilidad OCCRE: Redis, queues, workers, rate limiting distribuido, concurrencia, health checks, monitoreo y observabilidad, diferenciando instalado de propuesto.
---

# OCCRE Scalability Operations

## 1. Nombre
`occre-scalability-operations` — operación y crecimiento controlado.

## 2. Activación
Colas, workers, caché distribuida, rate limiting, concurrencia, health checks, observabilidad o planes de escalabilidad.

## 3. Objetivo
Preparar el sistema para mayor carga sin introducir complejidad no justificada ni asumir infraestructura inexistente.

## 4. Contexto tecnológico
Laravel 12, MySQL, Hostinger, posibles Redis/queues según disponibilidad real, health checks existentes y despliegue SFTP.

## 5. Competencias
- Laravel Queues y workers con supervisión básica.
- Caché distribuida y revocación cuando aplique.
- Rate limiting local frente a distribuido.
- Concurrencia, idempotencia y reintentos seguros.
- Health checks sin exposición interna.
- Monitoreo y observabilidad proporcionada al entorno real.

## 6. Procedimiento
1. Verificar qué servicios están realmente instalados y configurados.
2. Delimitar cuello de botella y métrica observable.
3. Diseñar cambio incremental con fallback.
4. Aplicar solo si hay autorización y capacidad operativa.
5. Probar en entorno aislado y documentar puesta en marcha.
6. Separar claramente "instalado", "propuesto" y "requiere infraestructura".

## 7. Criterios de seguridad
- Los health checks no exponen host, BD, credenciales ni conteos sensibles.
- Los workers no procesan datos sin autorización ni dejan secretos en logs.
- El rate limiting no puede omitirse cambiando cabeceras del cliente.
- La caché distribuida no almacena PII salvo decisión autorizada y cifrado.

## 8. Validaciones
- Comprobación de configuración real antes de recomendar Redis/queues.
- Prueba de job/worker con datos ficticios.
- Verificación de health check redactado.

## 9. Restricciones justificadas
- No instalar ni contratar servicios externos sin autorización.
- No afirmar escalabilidad horizontal si no hay infraestructura que la soporte.
- No modificar producción sin plan de observación y rollback.

## 10. Resultado esperado
Capacidad de crecimiento realista, con brechas explícitas y sin complejidad especulativa.
