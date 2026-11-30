---
name: occre-dependency-security
description: Seguridad de dependencias OCCRE: npm, Composer, lockfiles, CVE, paquetes abandonados, cadena de suministro y actualizaciones controladas.
---

# OCCRE Dependency Security

## 1. Nombre
`occre-dependency-security` — gestión segura de dependencias.

## 2. Activación
Actualizaciones de paquetes, advisories, auditorías npm/Composer, lockfiles, CI o incorporación/eliminación de librerías.

## 3. Objetivo
Reducir riesgo de cadena de suministro sin romper compatibilidad ni realizar actualizaciones indiscriminadas.

## 4. Contexto tecnológico
`package.json`/`package-lock.json`, `composer.json`/`composer.lock`, Angular 20, Ionic 8, Capacitor 8, Laravel 12, PHP 8.2.

## 5. Competencias
- Lectura dirigida de lockfiles y rangos semánticos.
- Clasificación de advisories por criticidad y exposición real.
- Actualizaciones controladas y verificadas por entorno.
- Detección de paquetes abandonados o innecesarios.
- Revisión de scripts de instalación y procedencia.

## 6. Procedimiento
1. Identificar dependencia, versión instalada y ruta de exposición.
2. Consultar advisory solo con alcance concreto.
3. Comprobar compatibilidad con el stack real y con plugins existentes.
4. Proponer actualización mínima con plan de reversión.
5. Aplicar únicamente previa autorización cuando cambie el árbol de dependencias.
6. Ejecutar auditoría focal, type-check/build y pruebas afectadas.

## 7. Criterios de seguridad
- Lockfiles se tratan como evidencia, no como ruido.
- No se ejecutan scripts de paquetes desconocidos sin revisión.
- No se elimina una dependencia usada por otro plugin sin comprobar referencias.
- Los resultados se reportan con versión, riesgo y acción, sin alarmismo.

## 8. Validaciones
- `npm audit`/`composer audit` dirigidos cuando corresponda.
- `npm ls` o equivalente para confirmar procedencia.
- Build o prueba focal posterior al cambio.

## 9. Restricciones justificadas
- No instalar dependencias para "probar" sin autorización.
- No usar `npm audit fix` ni `composer update` indiscriminadamente.
- No modificar configuración global del usuario.

## 10. Resultado esperado
Dependencias trazables, actualizaciones seguras y riesgo documentado sin cambios innecesarios.
