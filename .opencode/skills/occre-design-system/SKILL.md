---
name: occre-design-system
description: Sistema de diseño OCCRE: tokens, componentes y states visuales con identidad institucional fija. Azul #1D72B5, naranja #F39218, azul oscuro #071A2F, Oswald, Roboto, colores sólidos e Ionicons.
---

# OCCRE Design System

## 1. Nombre
`occre-design-system` — identidad visual y tokens de OCCRE/SGCM.

## 2. Activación
Diseño o revisión de tokens, colores, tipografía, componentes, estados visuales, jerarquía y consistencia institucional en Angular/Ionic.

## 3. Objetivo
Mantener una interfaz profesional, consistente e institucional sin introducir plantillas genéricas.

## 4. Contexto tecnológico
Angular 20, Ionic 8, CSS variables, Ionicons, Oswald para titulares y Roboto para contenido. Colores: azul `#1D72B5`, naranja `#F39218`, azul oscuro `#071A2F`.

## 5. Competencias
- Arquitectura de tokens primitivo → semántico → componente.
- Variables CSS y escalas de espaciado/tipografía existentes.
- Especificación de componentes y estados: default, hover, focus, active, disabled, error.
- Jerarquía visual y consistencia entre pantallas.
- Adaptación a componentes Ionic sin reemplazarlos.

## 6. Procedimiento
1. Inspeccionar variables CSS y tema actual antes de proponer cambios.
2. Identificar tokens existentes y reutilizarlos.
3. Definir semántica del componente y sus estados.
4. Aplicar cambios locales y justificar cada desviación.
5. Verificar contraste y consistencia en móvil/tablet/desktop.
6. Documentar nuevos tokens solo si son reutilizables.

## 7. Criterios de seguridad
- No usar color como único indicador de estado o error.
- Los estados de foco son visibles y accesibles.
- No exponer información sensible mediante texto decorativo o metadatos.
- La identidad institucional prevalece sobre tendencias visuales.

## 8. Validaciones
- Revisión visual de estados del componente.
- Contraste conforme con `occre-accessibility-testing`.
- Build y comprobación de que no se rompen estilos globales.

## 9. Restricciones justificadas
- Colores sólidos obligatorios; sin gradientes.
- No cambiar Oswald, Roboto ni Ionicons.
- No introducir shadcn, Radix ni Tailwind como dependencias nuevas.
- No aplicar temas completos ajenos al proyecto.

## 10. Resultado esperado
Componentes visualmente coherentes, tokens reutilizables e identidad OCCRE preservada.
