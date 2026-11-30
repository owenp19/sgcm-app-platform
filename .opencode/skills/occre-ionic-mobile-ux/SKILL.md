---
name: occre-ionic-mobile-ux
description: Experiencia móvil OCCRE con Ionic 8 y Capacitor 8: navegación, safe areas, teclado, responsive, componentes Ionic y experiencias diferenciadas por dispositivo.
---

# OCCRE Ionic Mobile UX

## 1. Nombre
`occre-ionic-mobile-ux` — interfaz y navegación móvil/tablet/desktop.

## 2. Activación
Pantallas Ionic, navegación, layout responsive, safe areas, teclado móvil, componentes `ion-*`, PWA o adaptación por plataforma.

## 3. Objetivo
Ofrecer una experiencia coherente con la identidad OCCRE y adecuada a cada dispositivo sin reescribir CSS global.

## 4. Contexto tecnológico
Ionic 8, Angular 20, Capacitor 8, Android/iOS/PWA, componentes Ionic existentes e Ionicons.

## 5. Competencias
- Navegación Ionic Router y guards existentes.
- Componentes Ionic nativos antes que sustitutos ajenos.
- Safe areas, StatusBar, teclado y gestures consistentes.
- `ion-grid`/`ion-row`/`ion-col` y CSS Grid/Flexbox por componente.
- Experiencias diferenciadas: móvil conservador, tablet aprovechado, desktop profesional.
- Accesibilidad básica integrada con `occre-accessibility-testing`.

## 6. Procedimiento
1. Identificar plataforma y breakpoint afectado.
2. Revisar marca, tema y componentes Ionic ya usados.
3. Aplicar ajuste local y justificarlo.
4. Verificar navegación y foco.
5. Comprobar build y, si aplica, sincronización nativa.

## 7. Criterios de seguridad
- No ocultar controles de autorización solo con CSS.
- Los deep links y parámetros de navegación se validan.
- No exponer información privada en metadatos ni enlaces compartibles.
- Mantener sesión y almacenamiento seguro según plataforma.

## 8. Validaciones
- Revisión en móvil, tablet y desktop cuando el cambio sea visual.
- Comprobación de foco y navegación por teclado.
- Build de producción y `npx cap sync` si hay cambio nativo.

## 9. Restricciones justificadas
- No cambiar paleta, tipografías ni iconos globales.
- No reescribir estilos globales masivamente.
- No añadir bibliotecas de UI ajenas sin autorización.

## 10. Resultado esperado
Interfaces Ionic consistentes, accesibles y adaptadas al dispositivo real.
