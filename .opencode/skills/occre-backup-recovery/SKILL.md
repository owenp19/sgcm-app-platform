---
name: occre-backup-recovery
description: Backups y recuperación OCCRE: MySQL, documentos, cifrado, retención, RPO/RTO, disaster recovery y pruebas de restauración aisladas.
---

# OCCRE Backup & Recovery

## 1. Nombre
`occre-backup-recovery` — continuidad y recuperación de información.

## 2. Activación
Diseño o revisión de respaldos, cifrado, retención, scripts de recuperación, RPO/RTO, simulacros o restauración.

## 3. Objetivo
Garantizar que los datos institucionales puedan restaurarse sin exposición ni pérdida silenciosa.

## 4. Contexto tecnológico
MySQL, documentos en almacenamiento privado, scripts en `scripts/backup/` y `scripts/restore/`, cifrado AES-256 con variable de entorno, manifests SHA-256.

## 5. Competencias
- Respaldos MySQL y de documentos con consistencia.
- Cifrado y claves fuera del repositorio.
- Retención diaria/semanal/mensual y verificación de integridad.
- RPO/RTO realistas y documentados.
- Procedimientos de restauración en entorno aislado.
- Registro de simulacros y lecciones aprendidas.

## 6. Procedimiento
1. Identificar qué se protege, dónde vive y quién puede restaurarlo.
2. Verificar scripts y variables de entorno sin imprimir secretos.
3. Comprobar manifests e integridad del último conjunto.
4. Planificar restauración en entorno aislado.
5. Ejecutar prueba autorizada y documentar resultado.
6. Actualizar procedimiento si aparece desviación.

## 7. Criterios de seguridad
- Respaldos cifrados y fuera de la raíz pública y de Git.
- La clave de cifrado nunca se escribe en archivos del proyecto.
- La restauración no sobrescribe producción sin autorización expresa.
- Los manifest verifican integridad antes de usar un respaldo.

## 8. Validaciones
- Verificación SHA-256 del conjunto.
- Restauración en base temporal con datos ficticios o aislada.
- Revisión de que no aparecen secretos en logs del script.

## 9. Restricciones justificadas
- No activar tareas programadas ni variables de entorno del usuario sin permiso.
- No eliminar respaldos antiguos fuera de la política aprobada.
- No prometer RPO/RTO no probados.

## 10. Resultado esperado
Respaldos verificables, procedimiento de restauración ejecutable y riesgo de pérdida documentado.
