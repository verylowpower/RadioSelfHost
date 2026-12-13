const LOOPBACK_IPS = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);
const PROXY_HEADERS = [
  'x-forwarded-for',
  'x-forwarded-host',
  'x-forwarded-proto',
  'cf-connecting-ip',
  'forwarded',
  'x-real-ip',
  'tailscale-user-login',
];

/**
 * Verify that an incoming HTTP or WebSocket upgrade request originated
 * directly from localhost without passing through any reverse proxy or tunnel.
 */
export function isLocalHostRequest(req) {
  const remoteAddr = req.socket?.remoteAddress || '';
  if (!LOOPBACK_IPS.has(remoteAddr)) {
    return false;
  }

  for (const header of PROXY_HEADERS) {
    if (req.headers[header] !== undefined) {
      return false;
    }
  }

  const rawHost = (req.headers.host || '').trim().toLowerCase();
  if (!rawHost) {
    return false;
  }

  // Strip optional :port (handles IPv4/hostname; IPv6 literal like [::1] is rejected unless localhost/127.0.0.1)
  const hostname = rawHost.split(':')[0];
  return hostname === 'localhost' || hostname === '127.0.0.1';
}

export function requireHost(req, res, next) {
  if (!isLocalHostRequest(req)) {
    if (req.path.startsWith('/api/')) {
      return res.status(403).json({
        error: 'Forbidden: Host studio APIs are only accessible from localhost.',
      });
    }
    return res
      .status(403)
      .type('text/plain')
      .send('403 Forbidden: Host Studio is only accessible directly on localhost.');
  }
  return next();
}

export function getListenerPin() {
  return (process.env.LISTENER_PIN || '').trim();
}

export function isListenerAuthorized(req) {
  const requiredPin = getListenerPin();
  if (!requiredPin) {
    return true;
  }

  const headerPin = req.headers['x-listener-pin'];
  if (typeof headerPin === 'string' && headerPin === requiredPin) {
    return true;
  }

  try {
    const url = new URL(req.url || '/', 'http://localhost');
    const queryPin = url.searchParams.get('pin') || '';
    return queryPin === requiredPin;
  } catch {
    return false;
  }
}
