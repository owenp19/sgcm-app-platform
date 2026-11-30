---
name: occre-mysql-engineering
description: Ingeniería MySQL/OCCRE: modelado, índices compuestos, EXPLAIN, joins, transacciones, bloqueos, concurrencia e integridad referencial.
---

# OCCRE MySQL Engineering

## 1. Nombre
`occre-mysql-engineering` — diseño y optimización de datos OCCRE.

## 2. Activación
Diseño de tablas, índices, consultas lentas, EXPLAIN, joins, transacciones, bloqueos, concurrencia e integridad referencial.

## 3. Objetivo
Obtener consultas correctas y eficientes con cambios incrementales y verificables.

## 4. Contexto tecnológico
MySQL, Laravel 12/Eloquent, migraciones incrementales, entorno de pruebas aislado y datos institucionales protegidos.

## 5. Competencias
- Normalización prudente y claves foráneas.
- Índices simples, compuestos y únicos según el patrón de consulta.
- Interpretación de EXPLAIN y EXPLAIN ANALYZE.
- Joins, subconsultas y agregaciones.
- Transacciones, aislamiento, bloqueos y concurrencia.
- Integridad referencial y consistencia ante fallos.

## 6. Procedimiento
1. Leer esquema y consulta implicada, solo el fragmento necesario.
2. Medir o explicar el comportamiento actual con EXPLAIN en entorno seguro.
3. Proponer índice o reescritura con justificación.
4. Verificar impacto en consultas vecinas y escrituras.
5. Aplicar migración incremental autorizada, nunca destructiva.
6. Documentar antes/después con evidencia.

## 7. Criterios de seguridad
- No optimizar a costa de exponer PII o saltarse autorización.
- No ejecutar ALTER/DROP/TRUNCATE/UPDATE/DELETE sobre datos reales sin permiso.
- Usar datos ficticios o base aislada para pruebas.
- Cada índice debe justificarse por patrón de acceso real.

## 8. Validaciones
- EXPLAIN antes y después.
- Prueba funcional de la consulta modificada.
- Revisión de que la migración sea reversible o tenga plan de rollback.

## 9. Restricciones justificadas
- No recorrer toda la base ni leer datos personales innecesarios.
- No asumir producción idéntica al entorno local.
- No crear índices "por si acaso".

## 10. Resultado esperado
Consultas predecibles, índices justificados e integridad preservada.
