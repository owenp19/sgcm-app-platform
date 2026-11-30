---
name: occre-security-baseline
description: Seguridad integral de OCCRE con ASVS nivel 2 como objetivo, OWASP Top 10, API Security, MASVS, threat modeling, secure by design y mínimo privilegio.
---

# OCCRE Security Baseline

## 1. Nombre
`occre-security-baseline` — base de seguridad por diseño para OCCRE/SGCM.

## 2. Activación
Revisiones de seguridad, cambios en autenticación/autorización, entradas de usuario, archivos, configuración, despliegue o manejo de datos institucionales. Se usa como marco transversal, no como auditoría general automática.

## 3. Objetivo
Aplicar criterios de seguridad demostrables y proporcionales al riesgo sin bloquear correcciones autorizadas.

## 4. Contexto tecnológico
Laravel 12, Angular 20, Ionic 8, Capacitor 8, MySQL, API REST JWT/cookies, Hostinger. ASVS nivel 2 se usa como referencia de objetivos; no implica certificación ni cumplimiento demostrado.

## 5. Competencias
- OWASP Top 10, ASVS y OWASP API Security Top 10.
- OWASP MASVS para Capacitor/Android/iOS.
- Threat modeling ligero (STRIDE) y gestión de riesgos.
- Secure by default, defensa en profundidad y mínimo privilegio.
- Revisión de código, configuración, logs y exposición de datos.

## 6. Procedimiento
1. Delimitar el componente y el flujo de datos antes de leer código.
2. Identificar activos, confianza y puntos de entrada.
3. Verificar autenticación, autorización por recurso, validación y saneamiento.
4. Revisar exposición de datos, errores, logs, CORS y cabeceras.
5. Priorizar hallazgos por impacto y explotabilidad; proponer corrección mínima.
6. Ejecutar validación focal y documentar evidencia.

## 7. Criterios de seguridad
- Toda entrada se considera no confiable.
- Los recursos privados requieren autorización en servidor, no solo ocultar UI.
- Secretos fuera del código y de los logs.
- Las excepciones no exponen stack traces en producción.
- Los cambios de autenticación o permisos se realizan solo dentro de la tarea autorizada.

## 8. Validaciones
- Pruebas unitarias/de integración relacionadas con el cambio.
- Revisión de diff antes de declarar seguro un componente.
- Comprobación de que no aparecen datos sensibles en respuestas ni logs.

## 9. Restricciones justificadas
- No realizar pruebas ofensivas contra sistemas reales sin autorización expresa.
- No ejecutar migraciones productivas ni operaciones destructivas sin aprobación.
- No afirmar cumplimiento ASVS sin evidencia de verificación.

## 10. Resultado esperado
Riesgos priorizados, correcciones aplicadas cuando estén autorizadas y evidencia verificable de seguridad.
