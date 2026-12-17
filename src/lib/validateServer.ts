import { toBaseUrl } from './serverUrl';

export type ProbeFailure =
  | 'timeout' // aucune réponse dans le délai
  | 'unreachable' // DNS, connexion refusée, certificat, réseau local interdit…
  | 'protected' // 401/403 ou page d'authentification placée devant Kavita
  | 'httpError' // autre statut HTTP d'erreur
  | 'notKavita';

export type ProbeResult = { ok: true; url: string } | { ok: false; reason: ProbeFailure; status?: number };
export type ValidationResult =
  | { ok: true; url: string }
  | { ok: false; url: string; reason: ProbeFailure; status?: number };

export const PROBE_TIMEOUT_MS = 8000;

type Reply = { status: number; url: string; body: string };

async function get(url: string, timeoutMs: number): Promise<Reply | 'timeout' | 'unreachable'> {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal, cache: 'no-store', credentials: 'omit' });
    // Le corps est lu avant d'annuler le minuteur : lui aussi peut rester bloqué.
    return { status: response.status, url: response.url || url, body: await response.text() };
  } catch {
    return timedOut ? 'timeout' : 'unreachable';
  } finally {
    clearTimeout(timer);
  }
}

const isSuccess = (reply: Reply) => reply.status >= 200 && reply.status < 300;

/**
 * Bases à essayer pour une page Kavita. Au démarrage, Kavita inscrit sa « Base URL » dans <base href> :
 * cela corrige une adresse trop profonde (https://hote/kavita/login) comme une adresse trop courte,
 * car Kavita répond aussi à la racine. Une base sans rapport trahit un proxy mal réglé : on l'ignore.
 */
export function baseCandidates(pageUrl: string, html: string): string[] {
  const page = toBaseUrl(pageUrl);
  if (!page) return [];
  const href = /<base\s[^>]*href=["']([^"']*)["']/i.exec(html)?.[1];
  let declared: string | null = null;
  try {
    declared = href ? toBaseUrl(new URL(href, pageUrl).toString()) : null;
  } catch {
    // href invalide : on garde l'adresse de la page.
  }
  if (!declared || declared === page) return [page];
  if (page.startsWith(declared)) return [declared];
  return declared.startsWith(page) ? [declared, page] : [page];
}

function isOidcConfig(body: string): boolean {
  try {
    const json: unknown = JSON.parse(body);
    if (typeof json !== 'object' || json === null) return false;
    const config = json as Record<string, unknown>;
    return typeof config.enabled === 'boolean' && typeof config.autoLogin === 'boolean';
  } catch {
    return false;
  }
}

async function probeApi(base: string, timeoutMs: number): Promise<'kavita' | 'notKavita' | 'timeout' | 'unreachable'> {
  // Kavita >= 0.8.8
  const oidc = await get(`${base}api/settings/oidc`, timeoutMs);
  if (typeof oidc === 'string') return oidc;
  if (isSuccess(oidc) && isOidcConfig(oidc.body)) return 'kavita';

  // Versions antérieures
  const admin = await get(`${base}api/admin/exists`, timeoutMs);
  if (typeof admin === 'string') return admin;
  return isSuccess(admin) && /^(true|false)$/.test(admin.body.trim()) ? 'kavita' : 'notKavita';
}

/** Vérifie qu'un Kavita répond à cette adresse, sans authentification. */
export async function probeServer(candidate: string, timeoutMs = PROBE_TIMEOUT_MS): Promise<ProbeResult> {
  const index = await get(candidate, timeoutMs);
  if (typeof index === 'string') return { ok: false, reason: index };
  if (index.status === 401 || index.status === 403) {
    return { ok: false, reason: 'protected', status: index.status };
  }
  if (!isSuccess(index)) return { ok: false, reason: 'httpError', status: index.status };

  if (!/<title>\s*Kavita\s*<\/title>/i.test(index.body)) {
    // Redirigé vers un autre hôte : typiquement Authelia, Authentik ou Cloudflare Access.
    const movedHost = new URL(index.url).hostname !== new URL(candidate).hostname;
    return { ok: false, reason: movedHost ? 'protected' : 'notKavita' };
  }

  let failure: ProbeResult = { ok: false, reason: 'notKavita' };
  for (const base of baseCandidates(index.url, index.body)) {
    const api = await probeApi(base, timeoutMs);
    if (api === 'kavita') return { ok: true, url: base };
    failure = { ok: false, reason: api };
  }
  return failure;
}

// Entre deux échecs, on rapporte celui qui en dit le plus : une réponse vaut mieux qu'un silence.
const INFORMATIVE: ProbeFailure[] = ['protected', 'httpError', 'notKavita', 'timeout', 'unreachable'];

export async function validateServer(
  candidates: string[],
  probe: (url: string) => Promise<ProbeResult> = probeServer,
): Promise<ValidationResult> {
  let best: Extract<ValidationResult, { ok: false }> | null = null;
  for (const url of candidates) {
    const result = await probe(url);
    if (result.ok) return result;
    if (!best || INFORMATIVE.indexOf(result.reason) < INFORMATIVE.indexOf(best.reason)) best = { ...result, url };
  }
  if (!best) throw new Error('validateServer: aucune adresse à tester');
  return best;
}

/** Vrai seulement si le serveur ne répond rien du tout ; une erreur immédiate est laissée à la WebView. */
export async function isServerSilent(baseUrl: string, timeoutMs: number): Promise<boolean> {
  return (await get(`${baseUrl}api/health`, timeoutMs)) === 'timeout';
}
