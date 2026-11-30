---
name: occre-session-memory
description: Memoria persistente de OCCRE/SGCM. Consulta estado compacto, recupera decisiones y registra cambios verificables sin secretos ni lecturas obligatorias completas.
---

# OCCRE Session Memory

## 1. Nombre
`occre-session-memory` — continuidad operativa del proyecto.

## 2. Activación
Al iniciar trabajo relevante, al retomar una tarea interrumpida o al finalizar cambios que deban persistir. No se activa para respuestas triviales ya resueltas en el contexto.

## 3. Objetivo
Mantener contexto verificable y breve entre sesiones, sin duplicar documentación ni almacenar información sensible.

## 4. Contexto tecnológico
Memoria en `docs/ai-memory/`; estado operativo en `PROJECT_STATE.md`. Fuente de verdad: el código y las pruebas ejecutadas, no la memoria sola.

## 5. Competencias
- Lectura selectiva de `current-state.md` y del checkpoint más reciente.
- Recuperación puntual de `decisions.md` o `architecture.md` solo si la tarea lo exige.
- Registro de decisiones aprobadas, avances y siguientes pasos.
- Checkpoints compactos con fecha, acciones, archivos y estado.

## 6. Procedimiento
1. Leer `docs/ai-memory/current-state.md`; ampliar solo la sección relacionada.
2. Si hay checkpoint reciente relevante, leer únicamente ese bloque.
3. Durante la tarea, anotar solo hechos comprobados con herramientas.
4. Al finalizar, actualizar `current-state.md`, `completed-work.md`/`pending-work.md` y `session-checkpoints.md` según corresponda.
5. Registrar en `decisions.md` únicamente decisiones aprobadas.

## 7. Criterios de seguridad
- Nunca guardar secretos, claves, `.env`, tokens ni datos personales.
- No presentar memoria desactualizada como evidencia: verificar el archivo real.
- No automizar commits ni publicar información del proyecto.

## 8. Validaciones
- Confirmar que cada línea registrada corresponde a una acción ejecutada.
- Revisar que no se duplica contenido ya documentado.
- Comprobar que el checkpoint tiene siguiente paso concreto.

## 9. Restricciones justificadas
- No leer los seis documentos de memoria en cada sesión: consume contexto sin aportar precisión.
- No convertir la memoria en historial conversacional.
- No modificar registros históricos de auditoría salvo error verificado.

## 10. Resultado esperado
Continuidad suficiente para retomar el trabajo, con decisiones trazables y sin exposición de información sensible.
