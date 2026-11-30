---
name: occre-frontend-performance
description: Rendimiento frontend OCCRE: bundle, lazy loading, change detection, Signals, RxJS, memoria, renderizado, imágenes, carga inicial y Core Web Vitals.
---

# OCCRE Frontend Performance

## 1. Nombre
`occre-frontend-performance` — rendimiento de la experiencia web/móvil.

## 2. Activación
Bundle grande, carga inicial lenta, renderizados excesivos, fugas de memoria, imágenes pesadas o degradación de Core Web Vitals.

## 3. Objetivo
Mejorar respuesta percibida y estabilidad del frontend sin sacrificar legibilidad ni accesibilidad.

## 4. Contexto tecnológico
Angular 20, Ionic 8, TypeScript 5.9, RxJS, Signals, PWA/service worker, Capacitor 8.

## 5. Competencias
- Lazy loading de rutas y componentes.
- Change Detection con `OnPush` y Signals cuando proceda.
- `trackBy`, virtualización cuando exista patrón y listas grandes.
- Suscripciones controladas y liberación de recursos.
- Optimización de imágenes y assets.
- Análisis de bundle y carga inicial con evidencia del build.

## 6. Procedimiento
1. Identificar síntoma y métrica aproximada.
2. Localizar componente o ruta implicada.
3. Elegir optimización de bajo riesgo y efecto medible.
4. Aplicar cambio local y conservar UX.
5. Verificar build, type-check y flujo afectado.
6. Reportar antes/después sin prometer métricas no medidas.

## 7. Criterios de seguridad
- No eliminar guards ni validaciones para acelerar rutas.
- No cachear data privada en memoria compartida o service worker sin control.
- No difundir tokens en URLs ni en telemetría.
- No degradar foco ni accesibilidad por animaciones o renderizado.

## 8. Validaciones
- Build de producción y revisión del tamaño de chunks.
- Comprobación de que no hay suscripciones huérfanas evidentes.
- Prueba manual del flujo afectado.

## 9. Restricciones justificadas
- No hacer refactor masivo por micro-optimización.
- No introducir librerías de monitoreo ajenas.
- No optimizar prematuramente sin evidencia.

## 10. Resultado esperado
Carga más ligera y comportamiento predecible, con cambios locales y verificables.
