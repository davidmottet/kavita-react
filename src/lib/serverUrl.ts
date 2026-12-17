const SCHEME = /^[a-z][a-z0-9+.-]*:\/\//i;

/** Une adresse de serveur est toujours stockée sans query ni hash, avec un « / » final. */
export function toBaseUrl(raw: string): string | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  // Des identifiants dans l'URL seraient stockés en clair et envoyés à chaque requête.
  if (!url.hostname || url.username || url.password) return null;
  const path = url.pathname.replace(/\/+$/, '');
  return `${url.protocol}//${url.host}${path}/`;
}

/** Adresses à essayer, dans l'ordre, ou null si la saisie est invalide. */
export function parseServerInput(input: string): string[] | null {
  const text = input.trim();
  if (!text || /\s/.test(text)) return null;

  if (SCHEME.test(text)) {
    const url = toBaseUrl(text);
    return url ? [url] : null;
  }

  // Sans schéma : HTTPS d'abord, pour ne pas émettre en clair vers un serveur qui sait chiffrer.
  const https = toBaseUrl(`https://${text}`);
  const http = toBaseUrl(`http://${text}`);
  return https && http ? [https, http] : null;
}

/** Hôte joignable seulement sur un réseau privé (LAN, VPN) : le HTTP y est courant. */
export function isPrivateHost(baseUrl: string): boolean {
  const host = new URL(baseUrl).hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (host.includes(':')) return host === '::1' || /^f[cd][0-9a-f]{2}:/.test(host) || /^fe[89ab][0-9a-f]:/.test(host);

  const ip = /^(\d+)\.(\d+)\.\d+\.\d+$/.exec(host);
  if (ip) {
    const a = Number(ip[1]);
    const b = Number(ip[2]);
    return (
      a === 10 ||
      a === 127 ||
      (a === 192 && b === 168) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 169 && b === 254) ||
      (a === 100 && b >= 64 && b <= 127) // CGNAT, utilisé par Tailscale
    );
  }
  return !host.includes('.') || /\.(local|lan|home|internal|home\.arpa)$/.test(host);
}
