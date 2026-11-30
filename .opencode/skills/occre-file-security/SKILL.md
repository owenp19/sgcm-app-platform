---
name: occre-file-security
description: Seguridad documental OCCRE: carga y descarga privada, MIME real, path traversal, almacenamiento privado, cifrado, enlaces temporales y control de acceso.
---

# OCCRE File Security

## 1. Nombre
`occre-file-security` — protección de archivos y expedientes.

## 2. Activación
Subidas, descargas, visor de documentos, almacenamiento privado, URLs firmadas, cifrado, MIME, nombres de archivo o control de acceso documental.

## 3. Objetivo
Evitar acceso indirecto, suplantación de tipo de archivo y exposición de documentos institucionales.

## 4. Contexto tecnológico
Laravel 12, almacenamiento local privado (`storage/`), MySQL, Angular/Ionic para carga y visualización, documentos de expedientes y constancias.

## 5. Competencias
- Validación de MIME real y extensión coherente.
- Sanitización de nombres y prevención de path traversal.
- Almacenamiento fuera de `public/` y rutas controladas por servidor.
- Descargas privadas con autorización por recurso.
- Enlaces temporales firmados y cifrado cuando aplique.
- Auditoría de accesos sin exponer PII.

## 6. Procedimiento
1. Identificar origen del archivo, destino y actor autorizado.
2. Validar tamaño, extensión, MIME declarado y MIME real.
3. Generar nombre almacenado no predecible; nunca usar nombre del cliente como ruta.
4. Verificar autorización en servidor antes de servir o eliminar.
5. Aplicar cambios autorizados y probar casos positivos y negativos.
6. Confirmar que no hay archivos accesibles por URL directa.

## 7. Criterios de seguridad
- El tipo real del archivo manda, no la extensión ni el Content-Type del cliente.
- Las rutas se construyen en servidor y se normalizan.
- Los enlaces temporales expiran y están ligados a un recurso.
- Los documentos privados nunca se indexan ni se sirven desde carpeta pública.
- Los errores no revelan rutas internas.

## 8. Validaciones
- Prueba con archivo válido, extensión engañosa y nombre con `../`.
- Verificación de que otro usuario no puede descargar el documento.
- Revisión de permisos de almacenamiento y logs sin PII.

## 9. Restricciones justificadas
- No mover documentos reales ni modificar datos sin autorización.
- No usar bibliotecas nuevas sin aprobación.
- No publicar enlaces permanentes para información protegida.

## 10. Resultado esperado
Carga y descarga controladas, con trazabilidad y sin exposición directa de expedientes.
