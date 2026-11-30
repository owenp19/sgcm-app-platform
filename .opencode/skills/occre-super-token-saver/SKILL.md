---
name: occre-super-token-saver
description: Skill obligatorio para todas las tareas de OCCRE/SGCM. Controla contexto, lectura selectiva, búsquedas dirigidas, reutilización y verificaciones necesarias sin sacrificar seguridad.
---

# OCCRE Super Token Saver

## 1. Nombre
`occre-super-token-saver` — ahorro de contexto y disciplina operativa para OCCRE/SGCM.

## 2. Activación
Se activa **siempre**, antes de cualquier tarea de análisis, corrección, implementación, verificación o documentación en este proyecto. Se aplica durante toda la sesión. No sustituye a las skills especializadas; determina cómo leer, buscar y verificar.

## 3. Objetivo
Obtener el resultado correcto con el menor consumo de contexto posible, conservando integridad, seguridad, trazabilidad y pruebas.

## 4. Contexto tecnológico
Angular 20, TypeScript 5.9, Ionic 8, Capacitor 8, Laravel 12, PHP 8.2, MySQL, OpenCode. Memoria compacta en `docs/ai-memory/`; estado operativo en `PROJECT_STATE.md`.

## 5. Competencias
- Presupuesto de contexto y lectura selectiva.
- Búsquedas dirigidas con `glob`/`grep` y `offset`/`limit`.
- Reutilización de resultados ya verificados.
- Checkpoints breves y trazables.
- Verificación mínima pero suficiente.

## 6. Procedimiento
1. Leer `docs/ai-memory/current-state.md` y, si aplica, `PROJECT_STATE.md`; ampliar solo la sección necesaria de otra memoria.
2. Identificar archivos implicados por símbolo, ruta o mensaje de error; no recorrer el repositorio completo.
3. Leer fragmentos concretos antes de decidir; evitar releer lo ya resumido.
4. Modificar solo las líneas necesarias con `edit`; usar `write` únicamente para archivos nuevos o reemplazo total justificado.
5. Reutilizar hallazgos anteriores cuando estén contrastados; no repetir auditorías documentadas.
6. Ejecutar solo pruebas y comprobaciones afectadas.
7. Registrar cambios verificables y checkpoints compactos.

## 7. Criterios de seguridad
- El ahorro nunca justifica omitir validación de seguridad, autorización, integridad de datos ni pruebas críticas.
- No se inventan resultados: toda afirmación debe estar basada en una herramienta ejecutada.
- No se almacenan secretos, credenciales ni datos personales en memoria ni informes.
- Las operaciones destructivas o irreversibles requieren autorización expresa.

## 8. Validaciones
- Antes de editar: archivo leído, dependencias directas identificadas y alcance confirmado.
- Después de editar: prueba focal, type-check/lint aplicable o comprobación estática del cambio.
- Antes de informar: `git status` o revisión equivalente para conocer cambios reales.

## 9. Restricciones justificadas
- No cargar todas las skills simultáneamente: apenas las necesarias.
- No leer `node_modules`, `vendor`, binarios ni documentación ajena sin dependencia demostrada.
- No lanzar agentes paralelos para tareas simples; su coste de contexto suele superar el beneficio.
- No generar informes extensos salvo petición explícita.

## 10. Resultado esperado
Cambios mínimos y verificados, memoria actualizada, contexto contenido y entregable claro: tarea, archivos, validación y estado.
