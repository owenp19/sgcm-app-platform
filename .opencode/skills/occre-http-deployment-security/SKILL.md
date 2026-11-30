---
name: occre-http-deployment-security
description: Seguridad de despliegue OCCRE sobre Hostinger: HTTPS/TLS, HSTS, CSP, CORS, headers, .htaccess, public directory, SFTP, entorno y rollback.
---

# OCCRE HTTP & Deployment Security

## 1. Nombre
`occre-http-deployment-security` — transporte y despliegue seguro.

## 2. Activación
Cambios en HTTPS, certificados, headers, CORS, `.htaccess`, directorio público, variables de entorno, SFTP, publicación o rollback.

## 3. Objetivo
Publicar la aplicación sin exponer secretos, archivos internos ni configuración insegura.

## 4. Contexto tecnológico
Hostinger con directorio público de Laravel, Angular/Ionic compilado, SFTP, `.htaccess`, PHP 8.2, variables de entorno fuera del repositorio.

## 5. Competencias
- HTTPS y HSTS progresivo, sin asumir VPS.
- CSP compatible con Angular/Ionic y recursos existentes.
- CORS restringido a orígenes autorizados.
- Security headers coherentes con la API.
- Aislamiento de `public/` y protección de `.env`, `.git` y respaldos.
- Despliegue por SFTP, verificación y rollback.

## 6. Procedimiento
1. Identificar entorno real (local, staging, producción) y dominio autorizado.
2. Revisar configuración de transporte y headers antes de tocar código.
3. Validar que secretos estén fuera del árbol publicado.
4. Aplicar cambio autorizado y comprobar build de producción.
5. Publicar con lista explícita de archivos; verificar rutas críticas.
6. Definir rollback antes de iniciar el despliegue.

## 7. Criterios de seguridad
- Producción solo sobre HTTPS; HTTP se usa únicamente en desarrollo local autorizado.
- No existe `*` en CORS con credenciales.
- `.env`, claves, logs y respaldos no son accesibles por URL.
- La información de error en producción no revela stack traces.
- El rollback no borra datos sin autorización.

## 8. Validaciones
- Comprobación de headers con petición controlada.
- Verificación de que el build no incluye secretos ni mapas no deseados.
- Comprobación posterior de login, API y resource público principal.

## 9. Restricciones justificadas
- No asumir Redis, VPS o servicios externos no contratados.
- No modificar `.env` ni certificados sin autorización.
- No publicar desde una rama o carpeta no verificada.

## 10. Resultado esperado
Despliegue reproducible, transporte seguro y recuperación clara ante fallos.
