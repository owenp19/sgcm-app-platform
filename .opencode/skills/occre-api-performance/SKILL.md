---
name: occre-api-performance
description: Rendimiento de endpoints OCCRE: paginación, cursor pagination, eager loading, N+1, consultas, caché segura y reducción de payloads.
---

# OCCRE API Performance

## 1. Nombre
`occre-api-performance` — rendimiento medible de la API.

## 2. Activación
Endpoints lentos, listados grandes, N+1, paginación, tamaño de respuesta, caché de datos no sensibles o latencia percibida.

## 3. Objetivo
Mejorar tiempo de respuesta y consumo sin comprometer autorización ni frescura de datos.

## 4. Contexto tecnológico
Laravel 12, Eloquent, MySQL, API Resources, paginación existente, caché disponible según entorno.

## 5. Competencias
- Paginación por offset y cursor cuando el volumen lo justifica.
- Eager loading (`with`/`load`) y prevención de N+1.
- `select` específico y reducción de relaciones innecesarias.
- Caché segura solo para datos públicos o no sensibles.
- Compresión y payload mínimo compatible con el contrato.
- Medición antes/después con criterio.

## 6. Procedimiento
1. Identificar endpoint, parámetros y volumen real aproximado.
2. Contar consultas y revisar relaciones cargadas.
3. Elegir la optimización de menor riesgo.
4. Aplicar cambio autorizado manteniendo forma de respuesta.
5. Verificar latencia y corrección funcional.
6. Documentar impacto y límites de la caché si se usa.

## 7. Criterios de seguridad
- Nunca cachear expedientes, perfiles ni datos privados.
- La optimización no elimina validación ni autorización.
- Los datos caches deben tener invalidación y TTL explícitos.
- No ejecutar consultas pesadas en producción sin control.

## 8. Validaciones
- Prueba del endpoint con datos representativos ficticios.
- Revisión de consultas generadas y tiempo antes/después.
- Confirmación de que la paginación conserva filtros y orden.

## 9. Restricciones justificadas
- No introducir Redis o servicios externos no instalados sin autorización.
- No cambiar contratos de respuesta sin coordinación.
- No optimizar prematuramente sin evidencia.

## 10. Resultado esperado
Respuestas más pequeñas y rápidas, con autorización intacta y caché bajo control.
