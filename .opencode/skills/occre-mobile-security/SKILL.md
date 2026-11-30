---
name: occre-mobile-security
description: Seguridad móvil OCCRE con Capacitor 8, Android/iOS, Keychain/Keystore, WebView, permisos, HTTPS, deep links y protección de sesiones.
---

# OCCRE Mobile Security

## 1. Nombre
`occre-mobile-security` — seguridad de la app móvil OCCRE.

## 2. Activación
Cambios en Capacitor, plugins nativos, almacenamiento seguro, sesión móvil, WebView, permisos, deep links o configuración Android/iOS.

## 3. Objetivo
Proteger credenciales y datos institucionales en el cliente móvil sin degradar la experiencia ni romper la sesión.

## 4. Contexto tecnológico
Capacitor 8, Angular 20, Ionic 8, Android/iOS, `@aparajita/capacitor-secure-storage`, Keychain/Keystore, WebView.

## 5. Competencias
- OWASP MASVS aplicado de forma pragmática.
- Almacenamiento seguro y purga de legado inseguro.
- Permisos mínimos y manejo de resultados nativos.
- HTTPS, certificados y prevención de tráfico claro en release.
- WebView, deep links y navegación segura.
- Sesiones: Bearer nativo, cookies web y sincronización segura.

## 6. Procedimiento
1. Identificar plataforma real (web, Android, iOS) y plugin implicado.
2. Revisar qué dato se almacena, dónde y por cuánto tiempo.
3. Verificar permisos y superficie de exposición nativa.
4. Comprobar que las rutas de red usan HTTPS y destinos autorizados.
5. Aplicar cambios autorizados y ejecutar `npx cap sync` cuando corresponda.
6. Validar en dispositivo o emulador si el cambio es nativo.

## 7. Criterios de seguridad
- Tokens sensibles en almacenamiento nativo seguro, nunca en texto plano.
- No registrar credenciales, tokens ni PII en logs.
- Los permisos se solicitan solo cuando son necesarios.
- Release sin tráfico claro ni banderas de depuración inseguras.
- Los deep links validan destino y parámetros antes de navegar.

## 8. Validaciones
- Type-check del frontend y sincronización nativa cuando aplique.
- Revisión de manifiestos y configuración de WebView.
- Prueba manual o automatizada focal de la sesión en la plataforma afectada.

## 9. Restricciones justificadas
- No modificar firmas, keystore ni configuración nativa irreversible sin autorización.
- No instalar plugins o dependencias sin aprobación.
- No asumir iOS disponible solo porque existe carpeta `ios/`.

## 10. Resultado esperado
Sesión y datos protegidos en móvil, con configuración nativa coherente y pasos de verificación claros.
