import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  dedupeKey,
  identityOf,
  isPrivateCacheable,
  isPublicCacheable,
  isQueueable,
  privateCacheKey,
  publicCacheKey,
  quarantineKey,
  queueKey,
} from './.build/offline-policy.js';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const codeOf = (path) => read(path)
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\/\/.*$/gm, '');

test('el service worker no almacena la API en general', () => {
  const swConfig = JSON.parse(read('../../ngsw-config.json'));
  const apiGroups = swConfig.dataGroups.filter((group) =>
    group.urls.some((url) => url === '/api/**' || url.endsWith('/api/**')));

  assert.equal(apiGroups.length, 0, 'No debe existir una regla comodín para /api/**');
});

test('el service worker conserva recursos estáticos para uso offline', () => {
  const swConfig = JSON.parse(read('../../ngsw-config.json'));
  const names = swConfig.assetGroups.map((group) => group.name);

  assert.ok(names.includes('app'));
  assert.ok(names.includes('assets'));
  assert.ok(swConfig.assetGroups.some((group) => group.resources.files.includes('/assets/**')));
});

test('solo endpoints públicos explícitos son cacheables globalmente', () => {
  for (const url of [
    '/api/health',
    '/api/procedures',
    '/api/procedures/tramite',
    '/api/appointments/services',
    '/api/announcements/active',
    '/api/tourism-card/tariff',
  ]) {
    assert.equal(isPublicCacheable(url), true, url);
  }

  for (const url of [
    '/api/auth/profile',
    '/api/requests/my',
    '/api/documents/1/download',
    '/api/admin/reports',
    '/api/appointments/my',
    '/api/notifications',
  ]) {
    assert.equal(isPublicCacheable(url), false, url);
  }
});

test('la caché privada nunca incluye expedientes ni datos sensibles', () => {
  for (const url of [
    '/api/auth/profile',
    '/api/requests/my',
    '/api/requests/tracking/ABC',
    '/api/documents/1/download',
    '/api/admin/reports',
    '/api/users',
    '/api/audit-log',
    '/api/tourism-card/card/CODE/receipt',
  ]) {
    assert.equal(isPrivateCacheable(url), false, url);
  }

  assert.equal(isPrivateCacheable('/api/appointments/my'), true);
  assert.equal(isPrivateCacheable('/api/appointments/my', 'POST'), false);
  assert.equal(isPrivateCacheable('/assets/logo.png'), false);
});

test('dos usuarios en el mismo dispositivo nunca comparten claves privadas', () => {
  const userA = identityOf({ id: 1 });
  const userB = identityOf({ id: 2 });

  assert.notEqual(userA, userB);
  assert.notEqual(privateCacheKey(userA, '/api/appointments/my'), privateCacheKey(userB, '/api/appointments/my'));
  assert.notEqual(queueKey(userA), queueKey(userB));
  assert.notEqual(quarantineKey(userA), quarantineKey(userB));
});

test('sin identidad no se genera ninguna clave privada', () => {
  assert.equal(identityOf(null), null);
  assert.equal(privateCacheKey(null, '/api/appointments/my'), null);
  assert.equal(privateCacheKey(undefined, '/api/appointments/my'), null);
});

test('la caché pública es compartida y no depende del usuario', () => {
  const url = '/api/procedures/tramite';
  assert.equal(publicCacheKey(url), publicCacheKey(url));
  assert.doesNotMatch(publicCacheKey(url), /u1|u2/u);
});

test('no se encolan operaciones no idempotentes ni sensibles', () => {
  for (const [method, url] of [
    ['POST', '/api/requests'],
    ['DELETE', '/api/users/1'],
    ['PATCH', '/api/requests/1/status'],
    ['PUT', '/api/auth/profile'],
    ['PUT', '/api/documents/1/validate'],
  ]) {
    assert.equal(isQueueable(method, url), false, `${method} ${url}`);
  }
});

test('la deduplicación distingue método, URL y cuerpo', () => {
  assert.equal(dedupeKey('PUT', '/api/x', { a: 1 }), dedupeKey('PUT', '/api/x', { a: 1 }));
  assert.notEqual(dedupeKey('PUT', '/api/x', { a: 1 }), dedupeKey('PUT', '/api/x', { a: 2 }));
  assert.notEqual(dedupeKey('PUT', '/api/x'), dedupeKey('POST', '/api/x'));
});

test('OfflineService no usa fetch directo ni manipula credenciales', () => {
  const source = codeOf('../../src/app/services/offline.service.ts');
  assert.doesNotMatch(source, /\bfetch\s*\(/);
  assert.doesNotMatch(source, /Authorization/i);
  assert.doesNotMatch(source, /X-CSRF-Token/i);
});

test('la cola se reproduce mediante HttpClient con el header de replay', () => {
  const source = codeOf('../../src/app/services/offline-sync.service.ts');
  assert.match(source, /HttpClient/);
  assert.match(source, /OFFLINE_REPLAY_HEADER/);
  assert.doesNotMatch(source, /\bfetch\s*\(/);
});

test('CacheInterceptor se registra antes que NetworkInterceptor', () => {
  const moduleSource = read('../../src/app/app.module.ts');
  assert.ok(moduleSource.indexOf('useClass: CacheInterceptor') < moduleSource.indexOf('useClass: NetworkInterceptor'));
});

test('el cierre de sesión y el cambio de cuenta aíslan datos privados', () => {
  const source = read('../../src/app/services/auth.service.ts');
  assert.match(source, /clearLocalSession[\s\S]*quarantinePrivateData/);
  assert.match(source, /saveSession[\s\S]*quarantinePrivateData/);
});
