# Plan de Remediación de Dependencias — VULN-029 / VULN-030

**Fecha:** 2026-11-12
**Proyecto:** OCCRE (SGCM Platform)
**Estado:** PLAN — no aplicado. Requiere autorización expresa (modifica `composer.lock` / `package-lock.json`).
**Evidencia:** `composer audit` (2026-11-12) y `npm audit --omit=dev` (2026-11-12).

---

## 1. Backend — Composer (VULN-029)

`composer audit` reporta **8 advisories en 5 paquetes**. Todos son dependencias transitivas de `laravel/framework`, `kreait/laravel-firebase` o `maatwebsite/excel`.

| Paquete | Advisory | Versión afectada | Versión objetivo | Vía |
|---|---|---|---|---|
| `grpc/grpc` | GHSA-gvrc-7wf9-p7hg (CA store comprometido) | `<1.84.1` | `1.84.1` | Firebase/gRPC |
| `symfony/http-foundation` | CVE-2026-118514 + 3 PKSA | `<7.4.23` | `7.4.23` | Laravel |
| `symfony/http-kernel` | CVE-2026-123339 | `<7.4.23` | `7.4.23` | Laravel |
| `symfony/routing` | CVE-2026-118516 | `<7.4.23` | `7.4.23` | Laravel |
| `symfony/yaml` | CVE-2026-123792 (DoS) | `<7.4.23` | `7.4.23` | Laravel/Excel |

### Comando propuesto (dirigido, sin `composer update` global)

```powershell
cd backend
composer update symfony/http-foundation symfony/http-kernel symfony/routing symfony/yaml grpc/grpc --with-dependencies --no-interaction
composer audit --no-interaction
php vendor/phpunit/phpunit/phpunit tests/Feature/Security --colors=never
```

### Impacto y rollback

- **Impacto:** parches de seguridad dentro de la misma rama 7.4.x de Symfony y 1.84.x de gRPC; riesgo bajo de incompatibilidad.
- **Rollback:** `git checkout -- backend/composer.lock backend/vendor` (vendor no está en Git; restaurar con `composer install` desde el lock anterior respaldado).
- **Respaldo previo:** copiar `backend/composer.lock` a `C:\Users\Owen\Backups\OCCRE\fase2-seguridad-2026-11-12\backend\composer.lock`.

---

## 2. Frontend — npm (VULN-030)

`npm audit --omit=dev` reporta **20 vulnerabilidades: 3 críticas, 9 altas, 8 moderadas**. Todas tienen fix disponible.

### 2.1 Directas

| Paquete | Severidad | Rango vulnerable | Acción |
|---|---|---|---|
| `@capacitor/android` | Crítica | `>=8.3.5 <8.4.3` | Subir a `8.4.3` |
| `@capacitor/ios` | Crítica | `>=8.3.5 <8.4.3` | Subir a `8.4.3` |
| `@angular/core`, `common`, `compiler`, `router`, `service-worker` | Alta | `<20.3.33` (compiler `<20.3.27`) | Actualizar parches 20.3.x |
| `@angular/animations`, `forms`, `platform-browser*` | Moderada | `<20.3.33` | Misma actualización |

> `package.json` declara `^20.0.0` / `^8.4.0`, por lo que las versiones parcheadas son compatibles sin cambiar el rango declarado.

### 2.2 Transitivas

`tar` (crítica), `@xmldom/xmldom`, `brace-expansion`, `browserslist`, `fast-uri` (altas); `baseline-browser-mapping`, `glob`, `minimatch`, `rimraf` (moderadas). Se resuelven al actualizar el árbol con `npm audit fix` (sin `--force`).

### Comando propuesto (dirigido y verificable)

```powershell
# 1. Respaldo
Copy-Item package-lock.json "C:\Users\Owen\Backups\OCCRE\fase2-seguridad-2026-11-12\package-lock.json"

# 2. Actualización sin cambios mayores
npm install @capacitor/android@8.4.3 @capacitor/ios@8.4.3 --save-exact
npm update @angular/animations @angular/common @angular/compiler @angular/core @angular/forms @angular/platform-browser @angular/platform-browser-dynamic @angular/router @angular/service-worker
npm audit fix

# 3. Verificación
npm audit --omit=dev
npm run build
npx playwright test
```

### Impacto y rollback

- **Impacto:** parches dentro de Angular 20.3.x y Capacitor 8.4.x; no cambia versiones mayores ni la API pública.
- **Riesgo:** un parche de Angular puede alterar comportamiento de plantillas; se cubre con build + Playwright.
- **Rollback:** restaurar `package-lock.json` respaldado y ejecutar `npm ci`.
- **Prohibido:** `npm audit fix --force` (introduce cambios mayores).

---

## 3. Criterios de aceptación

- [ ] `composer audit` sin advisories.
- [ ] `npm audit --omit=dev` sin vulnerabilidades críticas/altas (moderadas evaluadas).
- [ ] Suite de seguridad backend: 41/41 en verde.
- [ ] `npm run build` OK.
- [ ] Playwright E2E OK (o justificación documentada si el entorno no lo permite).
- [ ] `composer.lock` y `package-lock.json` versionados en el mismo commit.

---

## 4. Autorización requerida

- [ ] Aprobar `composer update` dirigido (VULN-029).
- [ ] Aprobar actualización Angular 20.3.x + Capacitor 8.4.3 + `npm audit fix` (VULN-030).
- [ ] Confirmar ventana para recompilar la app Android/iOS tras Capacitor 8.4.3.
