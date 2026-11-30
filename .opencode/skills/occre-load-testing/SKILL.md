---
name: occre-load-testing
description: Pruebas de carga OCCRE: k6, concurrencia, latencia p50/p95/p99, throughput, estrés, saturación e integridad bajo concurrencia. Nunca contra producción sin autorización.
---

# OCCRE Load Testing

## 1. Nombre
`occre-load-testing` — verificación de comportamiento bajo carga.

## 2. Activación
Pruebas de carga, estrés, concurrencia, latencia, saturación o capacidad de endpoints y flujos críticos.

## 3. Objetivo
Detectar degradación y pérdida de integridad antes de que ocurra en uso real.

## 4. Contexto tecnológico
Laravel 12, MySQL, endpoints REST, entorno local o de pruebas aislado. k6 es una herramienta propuesta; no se asume instalada.

## 5. Competencias
- Diseño de escenarios representativos con datos ficticios.
- Ramp-up, carga sostenida, estrés y saturación.
- Métricas p50/p95/p99, throughput y tasa de error.
- Verificación de integridad bajo concurrencia (duplicados, stock, estados).
- Interpretación de cuellos de botella sin culpar al azar.

## 6. Procedimiento
1. Confirmar entorno de pruebas y autorización.
2. Definir objetivo, usuarios virtuales y duración.
3. Preparar datos ficticios y aislados.
4. Ejecutar escenario con herramienta disponible; si no existe, proponer instalación.
5. Correlacionar latencia con consultas, logs y recursos.
6. Reportar hallazgos con umbrales y siguiente acción.

## 7. Criterios de seguridad
- Nunca ejecutar carga contra producción sin autorización explícita.
- No usar datos reales de ciudadanos.
- No saturar servicios compartidos ni infraestructura de terceros.
- Los tokens de prueba no se registran ni se reutilizan en producción.

## 8. Validaciones
- Comprobación de que el entorno es aislado.
- Verificación de integridad posterior en base de pruebas.
- Repetición del escenario tras corrección cuando aplique.

## 9. Restricciones justificadas
- No instalar k6 ni otra herramienta sin autorización.
- No presentar resultados de laboratorio como capacidad de producción.
- No modificar límites de rate limiting solo para que la prueba pase.

## 10. Resultado esperado
Curvas de latencia y errores interpretables, con riesgos y recomendaciones claras.
