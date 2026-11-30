/**
 * Política de destinos de API. Se mantiene libre de Angular para poder
 * verificarla con pruebas unitarias simples de Node.
 */

export type BlockReason =
  | 'MALFORMED_URL'
  | 'BLOCKED_SCHEME'
  | 'INSECURE_PRODUCTION'
  | 'CREDENTIALS_IN_URL'
  | 'MANIPULATED_URL'
  | 'EXTERNAL_ORIGIN'
  | 'NON_LOCAL_CUSTOM';

export interface ApiDestinationPolicy {
  production: boolean;
  /** URL configurada en el environment (absoluta o '/api' relativa). */
  configuredApiUrl: string;
  /** Origen de la aplicación, necesario para resolver URLs relativas. */
  appOrigin?: string;
  /** URL personalizada válida solo en desarrollo. */
  customApiUrl?: string | null;
}

export interface DestinationEvaluation {
  allowed: boolean;
  /** true cuando el destino pertenece a la API autorizada. */
  isApi: boolean;
  url: URL;
  reason?: BlockReason;
}

const API_PREFIX = '/api';

function reject(reason: BlockReason, url: URL): DestinationEvaluation {
  return { allowed: false, isApi: false, url, reason };
}

function isAbsoluteUrl(raw: string): boolean {
  return /^[a-z][a-z\d+.-]*:\/\//i.test(raw) || raw.startsWith('//');
}

function parseUrl(raw: string, base?: string): URL | null {
  try {
    if (raw.startsWith('//')) {
      return base ? new URL(raw, base) : null;
    }
    if (!base && !isAbsoluteUrl(raw)) {
      return null;
    }
    return new URL(raw, base);
  } catch {
    return null;
  }
}

/** Orígenes autorizados a recibir credenciales. */
function apiOrigins(policy: ApiDestinationPolicy): Set<string> {
  const origins = new Set<string>();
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
export function isLocalUrl(url: URL): boolean {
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
export function validateConfiguredApiUrl(raw: string, policy: ApiDestinationPolicy): string {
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
export function evaluateDestination(raw: string, policy: ApiDestinationPolicy): DestinationEvaluation {
  const url = parseUrl(raw, policy.appOrigin);
  if (!url) {
    let fallback: URL;
    try {
      fallback = new URL(policy.appOrigin ?? 'https://invalid.local');
    } catch {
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
  } else if (!appOrigin || url.origin !== appOrigin.origin) {
    // Recursos ajenos a la API solo se permiten en el propio origen de la app.
    return reject('EXTERNAL_ORIGIN', url);
  }

  return { allowed: true, isApi, url };
}

/**
 * Verifica el destino final de una redirección. Una petición credencialada
 * nunca debe terminar en otro origen ni en una ruta que no sea de la API.
 */
export function assertSafeRedirect(
  raw: string | null | undefined,
  policy: ApiDestinationPolicy,
  expectedOrigin: string,
  credentialed: boolean,
): void {
  if (!raw) return;

  const target = evaluateDestination(raw, policy);
  if (!target.allowed || target.url.origin !== expectedOrigin || (credentialed && !target.isApi)) {
    throw new Error('Redirección no autorizada');
  }
}
