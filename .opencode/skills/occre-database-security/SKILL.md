---
name: occre-database-security
description: Seguridad MySQL/OCCRE: privilegios mínimos, protección de PII, cifrado, TLS, auditoría, respaldos, integridad y retención.
---

# OCCRE Database Security

## 1. Nombre
`occre-database-security` — protección de la base de datos institucional.

## 2. Activación
Cambios en esquema, usuarios MySQL, credenciales, conexiones, consultas con datos personales, auditoría, cifrado, respaldos o retención.

## 3. Objetivo
Reducir exposición y abuso de información sin interrumpir operaciones autorizadas.

## 4. Contexto tecnológico
MySQL, Laravel 12/Eloquent, migraciones incrementales, entorno de pruebas aislado y respaldos cifrados fuera del proyecto.

## 5. Competencias
- Usuarios y privilegios mínimos; nunca root en la aplicación.
- Protección de PII y minimización en consultas y respuestas.
- Consultas parametrizadas y Eloquent/Query Builder seguro.
- TLS cuando la infraestructura lo soporte; distinguir propuesto de instalado.
- Auditoría de accesos y cambios sin exponer datos personales.
- Integridad de respaldos, retención y recuperación.

## 6. Procedimiento
1. Delimitar tablas, campos sensibles y actores con acceso.
2. Verificar privilegios reales y forma de conexión.
3. Revisar consultas, logs y exposición indirecta de PII.
4. Proponer medida correctiva con impacto operativo.
5. Aplicar solo cambios autorizados; migraciones incrementales y reversibles.
6. Validar con datos ficticios o entorno aislado.

## 7. Criterios de seguridad
- Credenciales fuera del código y de los logs.
- Los datos personales se consultan solo cuando son necesarios.
- Ninguna cadena del cliente se interpola en SQL.
- Los respaldos se cifran y se almacenan fuera de la raíz pública.
- Las operaciones destructivas sobre datos reales requieren autorización expresa.

## 8. Validaciones
- Revisión de `SHOW GRANTS` y configuración de conexión, sin modificar usuarios.
- Pruebas en base aislada; nunca contra datos reales sin permiso.
- Comprobación de que los logs no contienen PII ni secretos.

## 9. Restricciones justificadas
- No ejecutar DDL/DML destructivo ni migraciones productivas sin autorización.
- No asumir Redis, TLS o auditoría avanzada disponible: verificar.
- No sustituir control de acceso en servidor por filtros de interfaz.

## 10. Resultado esperado
Acceso a datos mínimo, trazable y recuperable, con riesgos claramente separados entre instalado y propuesto.
