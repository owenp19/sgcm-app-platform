---
name: occre-testing-quality
description: Calidad y pruebas OCCRE: TDD, systematic debugging, verificación antes de completar, regresión, pruebas unitarias/integración/E2E con herramientas realmente disponibles.
---

# OCCRE Testing Quality

## 1. Nombre
`occre-testing-quality` — disciplina de verificación del proyecto.

## 2. Activación
Correcciones, nuevas funcionalidades, refactors, bugs intermitentes, antes de cerrar una tarea o cuando se requiera evidencia de regresión.

## 3. Objetivo
Demostrar que el cambio funciona y no rompe comportamiento existente con el menor conjunto de pruebas útil.

## 4. Contexto tecnológico
PHPUnit en Laravel, Node test/type-check/build en frontend, scripts focales en `tests/security/`, scripts de seguridad en `backend/tests/`. Playwright no está instalado; no depender de él.

## 5. Competencias
- Test Driven Development cuando sea adecuado: fallar, implementar, verificar.
- Depuración sistemática con hipótesis y evidencia.
- Pruebas unitarias, de integración y E2E con herramientas disponibles.
- Regresión dirigida y revisión de diff.
- Datos ficticios y entornos aislados.

## 6. Procedimiento
1. Formular el comportamiento esperado en forma verificable.
2. Revisar pruebas existentes relacionadas antes de crear nuevas.
3. Ejecutar la prueba focal y observar el resultado real.
4. Implementar el cambio mínimo.
5. Repetir prueba, type-check/lint/build según corresponda.
6. Documentar comando, resultado y limitación.

## 7. Criterios de seguridad
- Nunca declarar una prueba que no se ejecutó.
- No ejecutar suite completa ni pruebas de carga contra producción sin autorización.
- No usar datos personales reales en pruebas.
- Toda corrección de seguridad incluye caso positivo y negativo.

## 8. Validaciones
- Comando ejecutado con salida verificada.
- Revisión de que la prueba cubre el cambio y no un efecto collateral.
- Comprobación de que no se desactivaron pruebas para pasar.

## 9. Restricciones justificadas
- No depender de entornos de agente externos ni de MCP no instalado.
- No añadir dependencias de testing sin autorización.
- No modificar pruebas existentes para ocultar fallos reales.

## 10. Resultado esperado
Evidencia concreta de funcionamiento, regresión controlada y confianza proporcionada al cambio.
