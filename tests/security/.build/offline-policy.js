"use strict";
/**
 * Política pura (sin dependencias de Angular) que decide qué datos pueden
 * vivir en caché offline y qué operaciones pueden encolarse.
 *
 * Regla rectora: el service worker solo cachea recursos estáticos y endpoints
 * públicos expresamente listados. Los datos privados, si se cachean, deben
 * estar siempre asociados a una identidad de usuario.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.QUEUEABLE_ENDPOINTS = exports.OFFLINE_REPLAY_HEADER = void 0;
exports.isPublicCacheable = isPublicCacheable;
exports.isPrivateCacheable = isPrivateCacheable;
exports.isQueueable = isQueueable;
exports.identityOf = identityOf;
exports.publicCacheKey = publicCacheKey;
exports.privateCachePrefix = privateCachePrefix;
exports.privateCacheKey = privateCacheKey;
exports.queueKey = queueKey;
exports.quarantineKey = quarantineKey;
exports.dedupeKey = dedupeKey;
exports.OFFLINE_REPLAY_HEADER = 'X-OCCRE-Offline-Replay';
/** Endpoints públicos autorizados para caché. Cualquier alta nueva requiere revisión. */
const PUBLIC_CACHEABLE = [
    /\/api\/health(?:\?|$)/i,
    /\/api\/procedures(?:\/[^?/]+)?(?:\?|$)/i,
    /\/api\/appointments\/(?:services|offices)(?:\?|$)/i,
    /\/api\/announcements\/active(?:\?|$)/i,
    /\/api\/tourism-card\/tariff(?:\?|$)/i,
];
/** Operaciones idempotentes autorizadas para encolarse. Vacío por diseño. */
exports.QUEUEABLE_ENDPOINTS = [];
/** Fragmentos que nunca deben almacenarse, ni siquiera por usuario. */
const SENSITIVE_PATHS = [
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
function pathOf(url) {
    try {
        return new URL(url, 'https://offline.local').pathname;
    }
    catch {
        return '';
    }
}
function matchesAny(path, patterns) {
    return patterns.some((pattern) => pattern.test(path));
}
function isPublicCacheable(url) {
    return matchesAny(pathOf(url), PUBLIC_CACHEABLE);
}
function isPrivateCacheable(url, method = 'GET') {
    const verb = method.toUpperCase();
    if (verb !== 'GET' && verb !== 'HEAD')
        return false;
    const path = pathOf(url);
    if (!path.startsWith('/api/'))
        return false;
    if (isPublicCacheable(url))
        return false;
    return !SENSITIVE_PATHS.some((fragment) => path.toLowerCase().includes(fragment.toLowerCase()));
}
function isQueueable(method, url) {
    const verb = method.toUpperCase();
    // POST no es idempotente y DELETE es destructivo: nunca se encolan.
    if (verb !== 'PUT' && verb !== 'PATCH')
        return false;
    return matchesAny(pathOf(url), exports.QUEUEABLE_ENDPOINTS);
}
function identityOf(user) {
    if (!user || user.id === undefined || user.id === null)
        return null;
    return `u${String(user.id)}`;
}
function safePart(value) {
    return value.replace(/[^A-Za-z0-9_-]/g, '_');
}
/** Hash determinista de 64 bits: válido en navegador y Node, sin exponer la URL. */
function urlHash(url) {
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
function publicCacheKey(url) {
    return `occre_public_cache_${urlHash(url)}`;
}
function privateCachePrefix(identity) {
    return `occre_private_cache_${safePart(identity)}_`;
}
function privateCacheKey(identity, url) {
    if (!identity)
        return null;
    return `${privateCachePrefix(identity)}${urlHash(url)}`;
}
function queueKey(identity) {
    return `occre_offline_queue_${safePart(identity)}`;
}
function quarantineKey(identity) {
    return `occre_offline_quarantine_${safePart(identity)}`;
}
function dedupeKey(method, url, body) {
    const serialized = body === undefined ? '' : JSON.stringify(body);
    return `${method.toUpperCase()}|${url}|${serialized}`;
}
