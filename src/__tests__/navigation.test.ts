import { type AuthPhase, decideNavigation, INITIAL_PHASE, isLoginUrl, isReaderUrl, settlePhase } from '../lib/navigation';

const SERVER = 'https://hote.fr/kavita/';
const IDLE: AuthPhase = { active: false, leftServer: false };
const action = (url: string, phase = IDLE, isTopFrame?: boolean) =>
  decideNavigation({ url, isTopFrame }, SERVER, phase).action;

test.each([
  ['library/1/series/2/manga/3', true],
  ['library/1/series/2/manga/3?incognitoMode=true', true],
  ['library/1/series/2/manga/3/list/9', true],
  ['library/1/series/2/book/3', true],
  ['library/1/series/2/pdf/3', true],
  ['library/1/series/2', false],
  ['library/1/series/2/chapter/3', false],
  ['login', false],
])('lecteur %s = %s', (path, expected) => {
  expect(isReaderUrl(SERVER + path, SERVER)).toBe(expected);
});

test('un lien tiers contenant /manga/ ne passe pas pour un lecteur', () => {
  expect(isReaderUrl('https://anilist.co/library/1/series/2/manga/3', SERVER)).toBe(false);
});

test('reconnaît la connexion sous un sous-chemin', () => {
  expect(isLoginUrl('https://hote.fr/kavita/login?x=1', SERVER)).toBe(true);
  expect(isLoginUrl('https://hote.fr/kavita/loginx', SERVER)).toBe(false);
});

test.each([
  ['https://hote.fr/kavita/home', 'allow'],
  ['blob:https://hote.fr/uuid', 'allow'],
  ['about:blank', 'allow'],
  ['https://anilist.co/manga/1', 'external'],
  ['https://hote.fr.pirate.com/', 'external'],
  ['http://hote.fr/kavita/', 'external'],
  ['mailto:a@b.fr', 'external'],
  ['https://hote.fr/kavita/api/oauth/start?upstream=anilist', 'external'],
  ['intent://x#Intent;end', 'block'],
  ['file:///etc/hosts', 'block'],
  ['javascript:alert(1)', 'block'],
])('%s → %s', (url, expected) => {
  expect(action(url)).toBe(expected);
});

test('iframes tolérées, mais isTopFrame absent (Android) vaut page principale', () => {
  expect(action('https://tiers.fr/', IDLE, false)).toBe('allow');
  expect(action('intent://x', IDLE, false)).toBe('block');
  expect(action('https://tiers.fr/', IDLE, undefined)).toBe('external');
});

test('une iframe ne peut pas ouvrir la phase d’authentification', () => {
  const frame = decideNavigation({ url: `${SERVER}oidc/login`, isTopFrame: false }, SERVER, IDLE);
  expect(frame).toEqual({ action: 'allow', phase: IDLE });
  expect(action(`${SERVER}api/oauth/start`, IDLE, false)).toBe('allow');
});

test('connexion OIDC : le fournisseur reste dans l’appli, puis les liens ressortent', () => {
  let phase = decideNavigation({ url: `${SERVER}oidc/login` }, SERVER, IDLE).phase;
  // Fin de chargement tardive de /login, après la redirection automatique.
  phase = settlePhase(`${SERVER}login`, SERVER, phase);
  const idp = decideNavigation({ url: 'https://auth.hote.fr/authorize' }, SERVER, phase);
  expect(idp.action).toBe('allow');
  phase = settlePhase('https://auth.hote.fr/authorize', SERVER, idp.phase);
  phase = settlePhase(`${SERVER}signin-oidc`, SERVER, phase);
  expect(phase.active).toBe(true);
  phase = settlePhase(`${SERVER}home`, SERVER, phase);
  expect(action('https://anilist.co/', phase)).toBe('external');
});

test('proxy d’authentification au premier chargement', () => {
  const step = decideNavigation({ url: 'https://authelia.hote.fr/' }, SERVER, INITIAL_PHASE);
  expect(step.action).toBe('allow');
  expect(settlePhase(`${SERVER}login`, SERVER, step.phase)).toEqual(IDLE);
});

test('serveur enregistré en http puis passé en https : toujours reconnu, jamais l’inverse', () => {
  expect(isReaderUrl('https://nas.fr/library/1/series/2/manga/3', 'http://nas.fr/')).toBe(true);
  expect(isReaderUrl('http://nas.fr/library/1/series/2/manga/3', 'https://nas.fr/')).toBe(false);
});
