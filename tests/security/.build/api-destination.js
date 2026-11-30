"use strict";
/**
 * Política de destinos de API. Se mantiene libre de Angular para poder
 * verificarla con pruebas unitarias simples de Node.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.isLocalUrl = isLocalUrl;
exports.validateConfiguredApiUrl = validateConfiguredApiUrl;
exports.evaluateDestination = evaluateDestination;
exports.assertSafeRedirect = assertSafeRedirect;
const API_PREFIX = '/api';
function reject(reason, url) {
    return { allowed: false, isApi: false, url, reason };
}
function isAbsoluteUrl(raw) {
    return /^[a-z][a-z\d+.-]*:\/\//i.test(raw) || raw.startsWith('//');
}
function parseUrl(raw, base) {
    try {
        if (raw.startsWith('//')) {
            return base ? new URL(raw, base) : null;
        }
        if (!base && !isAbsoluteUrl(raw)) {
            return null;
        }
        return new URL(raw, base);
    }
    catch {
        return null;
    }
}
/** Orígenes autorizados a recibir credenciales. */
function apiOrigins(policy) {
    const origins = new Set();
    const base = parseUrl(policy.configuredApiUrl, policy.appOrigin);
    if (!base || (policy.production && base.protocol !== 'https:')) {
        return origins;
    }
    origins.add(base.origin);
    if (!policy.production && policy.customApiUrl) {
        const custom = parseUrl(policy.customApiUrl);
        if (custom && isLocalUrl(custom)) {
            origins.add(custom.origin);
        }
    }
    return origins;
}
/** Hosts permitidos para excepciones locales en desarrollo. */
function isLocalUrl(url) {
    const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, '');
    if (host === 'localhost' || host === '127.0.0.1' || host === '::1') {
        return true;
    }
    // Se excluye 169.254.x.x: es link-local y puede apuntar a metadatos cloud.
    return /^10\./.test(host)
        || /^192\.168\./.test(host)
        || /^172\.(1[6-9]|2\d|3[01])\./.test(host);
}
/**
 * Valida una URL escrita por el usuario en Ajustes > Servidor.
 * En producción la URL es fija y cualquier cambio se rechaza.
 */
function validateConfiguredApiUrl(raw, policy) {
    if (policy.production) {
        throw new Error('La URL de la API es fija en producción');
    }
    const value = raw.trim().replace(/\/+$/, '');
    if (!isAbsoluteUrl(value) || value.startsWith('//') || /[?]/.test(value) || /#/.test(value)) {
        throw new Error('URL de API no válida');
    }
    const url = parseUrl(value);
    if (!url || !['http:', 'https:'].includes(url.protocol)
        || url.username || url.password || !isLocalUrl(url)
        || !(url.pathname === API_PREFIX || url.pathname.startsWith(`${API_PREFIX}/`))) {
        throw new Error('Solo se permiten servidores locales en desarrollo');
    }
    return url.origin + url.pathname.replace(/\/+$/, '');
}
/**
 * Decide si una petición puede recibir credenciales (cookie/Bearer/CSRF).
 * Las URLs relativas que no apuntan a /api se dejan pasar sin credenciales.
 */
function evaluateDestination(raw, policy) {
    const url = parseUrl(raw, policy.appOrigin);
    if (!url) {
        let fallback;
        try {
            fallback = new URL(policy.appOrigin ?? 'https://invalid.local');
        }
        catch {
            fallback = new URL('https://invalid.local');
        }
        return reject('MALFORMED_URL', fallback);
    }
    if (raw.startsWith('//') || raw.includes('..') || raw.includes('\\')) {
        return reject('MANIPULATED_URL', url);
    }
    if (!['http:', 'https:'].includes(url.protocol)) {
        return reject('BLOCKED_SCHEME', url);
    }
    if (url.username || url.password) {
        return reject('CREDENTIALS_IN_URL', url);
    }
    if (policy.production && url.protocol !== 'https:') {
        return reject('INSECURE_PRODUCTION', url);
    }
    const isApi = url.pathname === API_PREFIX || url.pathname.startsWith(`${API_PREFIX}/`);
    const appOrigin = policy.appOrigin ? parseUrl(policy.appOrigin) : null;
    if (isApi) {
        if (!apiOrigins(policy).has(url.origin)) {
            return reject('EXTERNAL_ORIGIN', url);
        }
    }
    else if (!appOrigin || url.origin !== appOrigin.origin) {
        // Recursos ajenos a la API solo se permiten en el propio origen de la app.
        return reject('EXTERNAL_ORIGIN', url);
    }
    return { allowed: true, isApi, url };
}
/**
 * Verifica el destino final de una redirección. Una petición credencialada
 * nunca debe terminar en otro origen ni en una ruta que no sea de la API.
 */
function assertSafeRedirect(raw, policy, expectedOrigin, credentialed) {
    if (!raw)
        return;
    const target = evaluateDestination(raw, policy);
    if (!target.allowed || target.url.origin !== expectedOrigin || (credentialed && !target.isApi)) {
        throw new Error('Redirección no autorizada');
    }
}
