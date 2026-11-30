---
name: occre-angular-engineering
description: Ingeniería Angular 20/TypeScript 5.9 para OCCRE: standalone, Signals, RxJS, DI, lazy loading, routing, guards, interceptors, arquitectura por features y tipado estricto.
---

# OCCRE Angular Engineering

## 1. Nombre
`occre-angular-engineering` — arquitectura y calidad del frontend Angular.

## 2. Activación
Componentes, rutas, guards, interceptores, servicios, Signals, RxJS, DI, tipado, build o estructura de funcionalidades.

## 3. Objetivo
Mantener un frontend modular, tipado y predecible sin reorganizaciones innecesarias.

## 4. Contexto tecnológico
Angular 20, TypeScript 5.9, Ionic 8, standalone components, Signals, RxJS, Core/Shared/Features, Capacitor 8.

## 5. Competencias
- Componentes pequeños y reutilizables; Change Detection consciente.
- Signals para estado local y derivado cuando encaje.
- RxJS con propagación clara y cancelación/async pipe.
- DI con servicios singleton y límites de responsabilidad.
- Lazy loading por feature y rutas protegidas.
- Interceptors centralizados y tipado estricto sin `any` gratuito.
- Convenciones existentes de imports y aliases.

## 6. Procedimiento
1. Localizar feature, componente y dependencias directas.
2. Leer solo el fragmento implicado y sus tipos.
3. Aplicar cambio mínimo conservando contratos y UI existente.
4. Ejecutar type-check y prueba focal.
5. Revisar imports/rutas y build cuando el cambio sea estructural.

## 7. Criterios de seguridad
- No confiar en validación de interfaz para autorización.
- No adjuntar credenciales a destinos no autorizados.
- No guardar tokens en almacenamiento inseguro.
- No desactivar strict mode ni usar `any` para silenciar errores.

## 8. Validaciones
- `npx tsc --noEmit -p tsconfig.app.json` o equivalente.
- Prueba unitaria/focal si existe patrón en el proyecto.
- `npm run build` cuando cambia configuración, rutas o DI.

## 9. Restricciones justificadas
- No reestructurar Core/Shared/Features por preferencia personal.
- No introducir librerías de UI ajenas sin autorización.
- No romper compatibilidad con Ionic ni con Capacitor.

## 10. Resultado esperado
Código Angular tipado, modular y verificable, alineado con la arquitectura real.
