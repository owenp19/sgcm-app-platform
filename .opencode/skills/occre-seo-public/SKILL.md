---
name: occre-seo-public
description: SEO de páginas públicas OCCRE. Meta tags, Open Graph, schema.org y URLs semánticas, protegiendo expedientes, paneles y contenido privado contra indexación.
---

# OCCRE SEO Public

## 1. Nombre
`occre-seo-public` — visibilidad controlada de páginas públicas.

## 2. Activación
Cambios en metadatos, Open Graph, sitemap, robots, canonical, schema.org o URLs de páginas públicas. Se conserva porque existen rutas públicas reales como `welcome`, `register`, `recover-password`, `record-search` y tarjeta turística.

## 3. Objetivo
Mejorar descubrimiento de información pública sin indexar información institucional privada.

## 4. Contexto tecnológico
Angular 20, Ionic 8, rutas públicas sin `AuthGuard`, rutas autenticadas y admin, API Laravel.

## 5. Competencias
- Meta title/description y Open Graph para páginas públicas.
- canonical y URLs semánticas estables.
- schema.org limitado a Organization/Article cuando corresponda.
- sitemap y robots coherentes con rutas públicas.
- Clasificación de rutas públicas frente a protegidas.

## 6. Procedimiento
1. Confirmar que la ruta es pública y no contiene PII.
2. Revisar metadatos existentes antes de añadir nuevos.
3. Aplicar cambios mínimos al componente o configuración correspondiente.
4. Verificar que no aparece contenido privado en HTML ni JSON-LD.
5. Comprobar robots/sitemap si cambia el conjunto de rutas públicas.

## 7. Criterios de seguridad
- Nunca indexar expedientes, perfiles, paneles admin, documentos ni rutas autenticadas.
- No incluir tokens, códigos de recibo ni parámetros sensibles en canonical u Open Graph.
- No exponer datos de ciudadanos en metadatos ni schema.
- Las rutas de tarjeta con código actúan como credencial: no se publicitan.

## 8. Validaciones
- Revisión de la ruta y de sus guards.
- Comprobación del HTML generado y de metadatos.
- Verificación de robots.txt y sitemap cuando aplique.

## 9. Restricciones justificadas
- No añadir SEO a rutas auth/admin por "completitud".
- No exponer información privada para mejorar posicionamiento.
- No introducir paquetes de SEO sin autorización.

## 10. Resultado esperado
Páginas públicas legibles para motores de búsqueda y contenido protegido fuera del índice.
