import test from 'node:test';
import assert from 'node:assert/strict';
import {
  assertSafeRedirect,
  evaluateDestination,
  validateConfiguredApiUrl,
} from './.build/api-destination.js';

const API = 'https://lightslategray-loris-726565.hostingersite.com/api';
const prodPolicy = {
  production: true,
  configuredApiUrl: API,
  appOrigin: 'https://app.example.com',
};
const devPolicy = {
  production: false,
  configuredApiUrl: '/api',
  appOrigin: 'http://localhost:8100',
};

test('acepta el origen legítimo de producción', () => {
  const result = evaluateDestination(`${API}/auth/login`, prodPolicy);
  assert.equal(result.allowed, true);
  assert.equal(result.isApi, true);
});

test('acepta rutas relativas /api en desarrollo', () => {
  const result = evaluateDestination('/api/auth/profile', devPolicy);
  assert.equal(result.allowed, true);
  assert.equal(result.isApi, true);
});

test('deja pasar recursos ajenos a la API sin credenciales', () => {
  const result = evaluateDestination('/assets/logo.png', devPolicy);
  assert.equal(result.allowed, true);
  assert.equal(result.isApi, false);
});

test('rechaza dominios externos', () => {
  const result = evaluateDestination('https://evil.test/api/auth/login', prodPolicy);
  assert.equal(result.allowed, false);
  assert.equal(result.reason, 'EXTERNAL_ORIGIN');
});

test('rechaza dominios manipulados por sufijo', () => {
  const result = evaluateDestination(`https://${new URL(API).host}.evil.test/api`, prodPolicy);
  assert.equal(result.allowed, false);
});

test('rechaza manipulación de puerto', () => {
  const result = evaluateDestination('https://lightslategray-loris-726565.hostingersite.com:8443/api', prodPolicy);
  assert.equal(result.allowed, false);
});

test('prohíbe HTTP en producción', () => {
  const result = evaluateDestination('http://lightslategray-loris-726565.hostingersite.com/api', prodPolicy);
  assert.equal(result.allowed, false);
  assert.equal(result.reason, 'INSECURE_PRODUCTION');
});

test('rechaza credenciales embebidas en la URL', () => {
  const result = evaluateDestination('https://user:pass@lightslategray-loris-726565.hostingersite.com/api', prodPolicy);
  assert.equal(result.allowed, false);
  assert.equal(result.reason, 'CREDENTIALS_IN_URL');
});

test('rechaza URLs protocol-relative y traversal', () => {
  assert.equal(evaluateDestination('//evil.test/api', prodPolicy).allowed, false);
  assert.equal(evaluateDestination(`${API}/api/../evil`, prodPolicy).reason, 'MANIPULATED_URL');
});

test('rechaza protocolos no HTTP', () => {
  const result = evaluateDestination('javascript:alert(1)', prodPolicy);
  assert.equal(result.allowed, false);
  assert.equal(result.reason, 'BLOCKED_SCHEME');
});

test('permite solo servidores locales personalizados en desarrollo', () => {
  const local = { ...devPolicy, customApiUrl: 'http://172.26.205.58:8000/api' };
  assert.equal(evaluateDestination('http://172.26.205.58:8000/api/auth/login', local).allowed, true);

  const external = { ...devPolicy, customApiUrl: 'https://evil.test/api' };
  assert.equal(evaluateDestination('https://evil.test/api/auth/login', external).allowed, false);
});

test('impide cambiar la URL de producción', () => {
  assert.throws(() => validateConfiguredApiUrl('https://evil.test/api', prodPolicy));
});

test('valida URLs locales de desarrollo y rechaza externas', () => {
  assert.equal(validateConfiguredApiUrl('http://127.0.0.1:8000/api/', devPolicy), 'http://127.0.0.1:8000/api');
  assert.throws(() => validateConfiguredApiUrl('https://evil.test/api', devPolicy));
  assert.throws(() => validateConfiguredApiUrl('ftp://127.0.0.1/api', devPolicy));
  assert.throws(() => validateConfiguredApiUrl('http://169.254.169.254/api', devPolicy));
});

test('rechaza recursos ajenos a la app aunque usen HTTPS', () => {
  const result = evaluateDestination('https://cdn.test/logo.png', prodPolicy);
  assert.equal(result.allowed, false);
  assert.equal(result.reason, 'EXTERNAL_ORIGIN');
});

test('en producción no envía credenciales a /api relativo de otro origen', () => {
  const result = evaluateDestination('/api/auth/profile', prodPolicy);
  assert.equal(result.allowed, false);
  assert.equal(result.reason, 'EXTERNAL_ORIGIN');
});

test('acepta /api relativo cuando la app y la API comparten origen', () => {
  const sameOrigin = {
    ...prodPolicy,
    configuredApiUrl: 'https://app.example.com/api',
  };
  const result = evaluateDestination('/api/auth/profile', sameOrigin);
  assert.equal(result.allowed, true);
  assert.equal(result.isApi, true);
});

test('acepta rutas relativas con origen nativo ficticio', () => {
  const nativePolicy = {
    ...devPolicy,
    appOrigin: 'https://app.local',
  };
  const result = evaluateDestination('/api/auth/profile', nativePolicy);
  assert.equal(result.allowed, true);
  assert.equal(result.isApi, true);
});

test('rechaza redirecciones externas o a rutas no API', () => {
  const apiOrigin = new URL(API).origin;

  assert.throws(() => assertSafeRedirect('https://evil.test/api', prodPolicy, apiOrigin, true));
  assert.throws(() => assertSafeRedirect('https://lightslategray-loris-726565.hostingersite.com/login', prodPolicy, apiOrigin, true));
  assert.doesNotThrow(() => assertSafeRedirect(`${API}/auth/profile`, prodPolicy, apiOrigin, true));
  assert.doesNotThrow(() => assertSafeRedirect(null, prodPolicy, apiOrigin, true));
});

test('rechaza redirecciones a otro origen API autorizado', () => {
  const local = { ...devPolicy, customApiUrl: 'http://127.0.0.1:8000/api' };
  assert.throws(() => assertSafeRedirect('/api/auth/profile', local, 'http://127.0.0.1:8000', true));
});
