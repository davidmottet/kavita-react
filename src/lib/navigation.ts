/**
 * Règles de navigation de la WebView.
 *
 * En temps normal, seul le serveur Kavita s'affiche dans l'appli. Mais une connexion OIDC (ou un proxy
 * d'authentification) passe par d'autres domaines et doit revenir ici, sinon le cookie de session
 * serait créé dans le navigateur. On suit donc une phase « auth » pendant laquelle ces domaines
 * sont tolérés.
 */
export type AuthPhase = { active: boolean; leftServer: boolean };
export type Decision = { action: 'allow' | 'external' | 'block'; phase: AuthPhase };

/** Au premier chargement, un proxy d'authentification peut rediriger avant même Kavita. */
export const INITIAL_PHASE: AuthPhase = { active: true, leftServer: false };
const IDLE: AuthPhase = { active: false, leftServer: false };

export const READER = /\/library\/\d+\/series\/\d+\/(manga|book|pdf)\/\d+(\/list\/[^/]+)?\/?$/;

const parse = (url: string): URL | null => {
  try {
    return new URL(url);
  } catch {
    return null;
  }
};

/** Accepte aussi le passage de http à https par le serveur lui-même, jamais l'inverse. */
const sameOrigin = (target: URL, server: URL) =>
  target.host === server.host &&
  (target.protocol === server.protocol || (server.protocol === 'http:' && target.protocol === 'https:'));

/** Chemin relatif à la base du serveur (« login », « oidc/login »), ou null hors du serveur. */
export function serverPath(url: string, server: string): string | null {
  const target = parse(url);
  const base = parse(server);
  if (!target || !base || !sameOrigin(target, base)) return null;
  return target.pathname.startsWith(base.pathname)
    ? target.pathname.slice(base.pathname.length)
    : target.pathname.slice(1);
}

export function isOnServer(url: string, server: string): boolean {
  return serverPath(url, server) !== null;
}

export function isReaderUrl(url: string, server: string): boolean {
  const path = serverPath(url, server);
  return path !== null && READER.test(`/${path}`);
}

export function isLoginUrl(url: string, server: string): boolean {
  return /^(login|registration)(\/|$)/.test(serverPath(url, server) ?? '');
}

const isOidcPath = (path: string) => /^(oidc\/|signin-oidc|signout-callback-oidc)/.test(path);

export function decideNavigation(
  request: { url: string; isTopFrame?: boolean },
  server: string,
  phase: AuthPhase,
): Decision {
  const { url } = request;
  if (/^(about|blob):/i.test(url)) return { action: 'allow', phase };

  const isWeb = /^https?:/i.test(url);
  // Une iframe (dans un livre, par exemple) ne doit jamais ouvrir la phase « auth » ni le navigateur.
  // Android ne renseigne pas isTopFrame : seul un « false » explicite désigne une iframe.
  if (request.isTopFrame === false) return { action: isWeb ? 'allow' : 'block', phase };

  const path = serverPath(url, server);
  if (path !== null) {
    if (/^oidc\/(login|logout)/.test(path)) return { action: 'allow', phase: { active: true, leftServer: false } };
    // Liaison AniList, Discord… : l'adresse porte sa propre clé, le navigateur peut donc la terminer.
    if (/^api\/oauth\/start/.test(path)) return { action: 'external', phase };
    return { action: 'allow', phase };
  }

  if (isWeb && phase.active) return { action: 'allow', phase: { active: true, leftServer: true } };
  return { action: isExternalUrl(url) ? 'external' : 'block', phase };
}

/** À appeler quand une page a fini de charger : ferme la phase « auth » au retour sur Kavita. */
export function settlePhase(url: string, server: string, phase: AuthPhase): AuthPhase {
  if (!phase.active) return phase;
  const path = serverPath(url, server);
  if (path === null) return { active: true, leftServer: true };
  if (isOidcPath(path)) return phase;
  return phase.leftServer || !isLoginUrl(url, server) ? IDLE : phase;
}

/** Schémas qu'on accepte de confier au système ; intent:, file:, javascript:… sont refusés. */
export function isExternalUrl(url: string): boolean {
  return /^(https?|mailto|tel):/i.test(url);
}
