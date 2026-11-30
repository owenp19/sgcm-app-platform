---
name: occre-accessibility-testing
description: Accesibilidad OCCRE: WCAG 2.2 AA, contraste, teclado, lectores de pantalla, formularios, foco, ARIA, navegación y accesibilidad móvil.
---

# OCCRE Accessibility Testing

## 1. Nombre
`occre-accessibility-testing` — verificación práctica de accesibilidad.

## 2. Activación
Revisión o cambio de pantallas, formularios, navegación, componentes Ionic, estados de error o contraste. No sustituye a una auditoría formal.

## 3. Objetivo
Garantizar que las pantallas críticas sean operables por teclado, comprensibles para lectores de pantalla y visualmente legibles.

## 4. Contexto tecnológico
Angular 20, Ionic 8, HTML semántico, CSS existente, Ionicons, Oswald/Roboto y paleta institucional.

## 5. Competencias
- WCAG 2.2 AA aplicado por criterio observable.
- Contraste con la paleta existente.
- Orden de foco, `tabindex` y navegación por teclado.
- Etiquetas, errores asociados y estados anunciables.
- ARIA solo cuando la semántica nativa no basta.
- Accesibilidad móvil: tamaño de objetivo, safe areas y zoom.

## 6. Procedimiento
1. Delimitar pantalla o componente y recorrido del usuario.
2. Verificar encabezados, etiquetas, alt, foco y errores.
3. Comprobar contraste de texto y estado con la paleta OCCRE.
4. Probar operación por teclado y lector cuando sea posible.
5. Aplicar mejora mínima justificada.
6. Registrar hallazgos con criterio WCAG y evidencia.

## 7. Criterios de seguridad
- No ocultar información de error o autorización por accesibilidad.
- No usar `aria-hidden` en controles interactivos.
- No exponer datos privados en texto alternativo ni etiquetas.
- La corrección no debe romper la identidad visual institucional.

## 8. Validaciones
- Checklist de foco, teclado, etiquetas, errores y contraste.
- Revisión del diff y del componente renderizado.
- Prueba manual focal cuando el cambio afecte interacción.

## 9. Restricciones justificadas
- No ejecutar auditorías masivas automáticas sin petición.
- No introducir bibliotecas de accesibilidad externas.
- No reclamar cumplimiento WCAG completo sin verificación suficiente.

## 10. Resultado esperado
Componentes accesibles de forma demostrable, con hallazgos concretos y mejoras mínimas.
