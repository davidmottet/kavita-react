import { en } from '../locales/en';
import { fr } from '../locales/fr';
import { pickMessages } from '../strings';

test('français pour un appareil en français, anglais sinon', () => {
  expect(pickMessages(['fr'])).toBe(fr);
  expect(pickMessages(['en', 'fr'])).toBe(en);
  expect(pickMessages(['ja'])).toBe(en);
  expect(pickMessages([null])).toBe(en);
  expect(pickMessages([])).toBe(en);
});

test('prend la première langue connue de la liste, comme iOS', () => {
  expect(pickMessages(['de', 'fr', 'en'])).toBe(fr);
  expect(pickMessages(['de', null, 'en', 'fr'])).toBe(en);
});

test('les deux langues ont des textes différents et non vides', () => {
  expect(en.strings.server.submit).toBe('Connect');
  expect(fr.strings.server.submit).toBe('Se connecter');
  for (const [kind, message] of Object.entries(en.loadError)) {
    expect(message.title).not.toBe(fr.loadError[kind as keyof typeof fr.loadError].title);
    expect(message.body.length).toBeGreaterThan(0);
  }
  expect(en.strings.server.insecureBody('a.fr')).toContain('a.fr');
});
