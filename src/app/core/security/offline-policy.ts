/**
 * Política pura (sin dependencias de Angular) que decide qué datos pueden
 * vivir en caché offline y qué operaciones pueden encolarse.
 *
 * Regla rectora: el service worker solo cachea recursos estáticos y endpoints
 * públicos expresamente listados. Los datos privados, si se cachean, deben
 * estar siempre asociados a una identidad de usuario.
 */

export const OFFLINE_REPLAY_HEADER = 'X-OCCRE-Offline-Replay';

/** Endpoints públicos autorizados para caché. Cualquier alta nueva requiere revisión. */
const PUBLIC_CACHEABLE: readonly RegExp[] = [
  /\/api\/health(?:\?|$)/i,
  /\/api\/procedures(?:\/[^?/]+)?(?:\?|$)/i,
  /\/api\/appointments\/(?:services|offices)(?:\?|$)/i,
  /\/api\/announcements\/active(?:\?|$)/i,
  /\/api\/tourism-card\/tariff(?:\?|$)/i,
];

/** Operaciones idempotentes autorizadas para encolarse. Vacío por diseño. */
export const QUEUEABLE_ENDPOINTS: readonly RegExp[] = [];

/** Fragmentos que nunca deben almacenarse, ni siquiera por usuario. */
const SENSITIVE_PATHS: readonly string[] = [
  '/auth/',
  '/documents',
  '/requests',
  '/admin',
  '/users',
  '/notifications',
  '/audit-log',
  '/certificates',
  '/devices',
  '/tourism-card/card',
  'download',
  'receipt',
  'export',
  'search-record',
];

function pathOf(url: string): string {
  try {
    return new URL(url, 'https://offline.local').pathname;
  } catch {
    return '';
  }
}

function matchesAny(path: string, patterns: readonly RegExp[]): boolean {
  return patterns.some((pattern) => pattern.test(path));
}

export function isPublicCacheable(url: string): boolean {
  return matchesAny(pathOf(url), PUBLIC_CACHEABLE);
}

export function isPrivateCacheable(url: string, method = 'GET'): boolean {
  const verb = method.toUpperCase();
  if (verb !== 'GET' && verb !== 'HEAD') return false;

  const path = pathOf(url);
  if (!path.startsWith('/api/')) return false;
  if (isPublicCacheable(url)) return false;

  return !SENSITIVE_PATHS.some((fragment) => path.toLowerCase().includes(fragment.toLowerCase()));
}

export function isQueueable(method: string, url: string): boolean {
  const verb = method.toUpperCase();
  // POST no es idempotente y DELETE es destructivo: nunca se encolan.
  if (verb !== 'PUT' && verb !== 'PATCH') return false;
  return matchesAny(pathOf(url), QUEUEABLE_ENDPOINTS);
}

export function identityOf(user: { id?: number | string } | null | undefined): string | null {
  if (!user || user.id === undefined || user.id === null) return null;
  return `u${String(user.id)}`;
}

function safePart(value: string): string {
  return value.replace(/[^A-Za-z0-9_-]/g, '_');
}

/** Hash determinista de 64 bits: válido en navegador y Node, sin exponer la URL. */
function urlHash(url: string): string {
  const parsed = new URL(url, 'https://offline.local');
  const value = parsed.pathname + parsed.search;
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;

  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    h1 = Math.imul(h1 ^ code, 0x01000193) >>> 0;
    h2 = Math.imul(h2 + code, 0x85ebca6b) >>> 0;
  }

  return `${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

export function publicCacheKey(url: string): string {
  return `occre_public_cache_${urlHash(url)}`;
}

export function privateCachePrefix(identity: string): string {
  return `occre_private_cache_${safePart(identity)}_`;
}

export function privateCacheKey(identity: string | null | undefined, url: string): string | null {
  if (!identity) return null;
  return `${privateCachePrefix(identity)}${urlHash(url)}`;
}

export function queueKey(identity: string): string {
  return `occre_offline_queue_${safePart(identity)}`;
}

export function quarantineKey(identity: string): string {
  return `occre_offline_quarantine_${safePart(identity)}`;
}

export function dedupeKey(method: string, url: string, body?: unknown): string {
  const serialized = body === undefined ? '' : JSON.stringify(body);
  return `${method.toUpperCase()}|${url}|${serialized}`;
}
