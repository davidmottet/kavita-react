import { baseCandidates, isServerSilent, probeServer, validateServer } from '../lib/validateServer';

type Route = { status?: number; body?: string; url?: string } | 'hang' | 'fail';
const OIDC = JSON.stringify({ autoLogin: false, disablePasswordAuthentication: false, providerName: null, enabled: false });
const page = (base = '/') => ({ body: `<head><title>Kavita</title><base href="${base}"></head>` });

function serve(routes: Record<string, Route>) {
  globalThis.fetch = jest.fn((url: string, init: RequestInit) => {
    const route = routes[url] ?? { status: 404, body: '' };
    if (route === 'fail') return Promise.reject(new TypeError('Network request failed'));
    if (route === 'hang') {
      return new Promise((_, reject) => init.signal?.addEventListener('abort', () => reject(new Error('Aborted'))));
    }
    return Promise.resolve({ status: route.status ?? 200, url: route.url ?? url, text: async () => route.body ?? '' });
  }) as unknown as typeof fetch;
}

test('reconnaît Kavita >= 0.8.8', async () => {
  serve({ 'https://k.fr/': page(), 'https://k.fr/api/settings/oidc': { body: OIDC } });
  expect(await probeServer('https://k.fr/')).toEqual({ ok: true, url: 'https://k.fr/' });
});

test('reconnaît une version antérieure', async () => {
  serve({ 'https://k.fr/': page(), 'https://k.fr/api/admin/exists': { body: 'true' } });
  expect(await probeServer('https://k.fr/')).toEqual({ ok: true, url: 'https://k.fr/' });
});

test('corrige une adresse profonde et suit la redirection vers HTTPS', async () => {
  serve({
    'http://k.fr/kavita/login/': { ...page('/kavita/'), url: 'https://k.fr/kavita/login' },
    'https://k.fr/kavita/api/settings/oidc': { body: OIDC },
  });
  expect(await probeServer('http://k.fr/kavita/login/')).toEqual({ ok: true, url: 'https://k.fr/kavita/' });
});

test('racine saisie alors que Kavita a une Base URL : adopte la base si son API répond', async () => {
  const routes = { 'https://k.fr/': page('/kavita/'), 'https://k.fr/api/settings/oidc': { body: OIDC } };
  serve({ ...routes, 'https://k.fr/kavita/api/settings/oidc': { body: OIDC } });
  expect(await probeServer('https://k.fr/')).toEqual({ ok: true, url: 'https://k.fr/kavita/' });
  serve(routes);
  expect(await probeServer('https://k.fr/')).toEqual({ ok: true, url: 'https://k.fr/' });
});

test('un 200 qui renvoie index.html pour l’API ne suffit pas', async () => {
  serve({ 'https://k.fr/': page(), 'https://k.fr/api/settings/oidc': page(), 'https://k.fr/api/admin/exists': page() });
  expect(await probeServer('https://k.fr/')).toEqual({ ok: false, reason: 'notKavita' });
});

test.each<[string, Route, object]>([
  ['autre appli', { body: '<title>Jellyfin</title>' }, { reason: 'notKavita' }],
  ['401', { status: 401 }, { reason: 'protected', status: 401 }],
  ['502', { status: 502 }, { reason: 'httpError', status: 502 }],
  ['proxy d’authentification', { body: 'Login', url: 'https://auth.fr/' }, { reason: 'protected' }],
  ['connexion refusée', 'fail', { reason: 'unreachable' }],
  ['silence', 'hang', { reason: 'timeout' }],
])('%s', async (_, route, expected) => {
  serve({ 'https://k.fr/': route });
  expect(await probeServer('https://k.fr/', 20)).toEqual({ ok: false, ...expected });
});

test('une base étrangère au chemin demandé est ignorée', () => {
  expect(baseCandidates('https://k.fr/kavita/', '<base href="/autre/">')).toEqual(['https://k.fr/kavita/']);
  expect(baseCandidates('https://k.fr/', '<base href="https://pirate.com/">')).toEqual(['https://k.fr/']);
});

test('essaie les adresses dans l’ordre et garde l’échec le plus parlant', async () => {
  const ok = await validateServer(['https://a/', 'http://a/'], async (url) =>
    url.startsWith('https') ? { ok: false, reason: 'unreachable' } : { ok: true, url },
  );
  expect(ok).toEqual({ ok: true, url: 'http://a/' });

  const ko = await validateServer(['https://a/', 'http://a/'], async (url) => ({
    ok: false,
    reason: url.startsWith('https') ? 'notKavita' : 'unreachable',
  }));
  expect(ko).toEqual({ ok: false, reason: 'notKavita', url: 'https://a/' });
});

test('silence distingué d’un refus immédiat', async () => {
  serve({ 'https://k.fr/api/health': 'hang' });
  expect(await isServerSilent('https://k.fr/', 20)).toBe(true);
  serve({ 'https://k.fr/api/health': 'fail' });
  expect(await isServerSilent('https://k.fr/', 20)).toBe(false);
});
