import { catalog } from '../locales';
import en from '../locales/en.json';
import { pickMessages, type DeviceLocale } from '../strings';

const locale = (languageCode: string | null, regionCode?: string, languageScriptCode?: string): DeviceLocale => ({
  languageCode,
  regionCode,
  languageScriptCode,
});

test('langue de l’appareil, anglais à défaut', () => {
  expect(pickMessages([locale('fr', 'FR')])).toBe(catalog.fr);
  expect(pickMessages([locale('en', 'US'), locale('fr', 'FR')])).toBe(catalog.en);
  expect(pickMessages([locale('br', 'FR')])).toBe(catalog.en);
  expect(pickMessages([locale(null)])).toBe(catalog.en);
  expect(pickMessages([])).toBe(catalog.en);
});

test('prend la première langue connue de la liste, comme iOS', () => {
  expect(pickMessages([locale('br', 'FR'), locale('fr', 'FR'), locale('en', 'US')])).toBe(catalog.fr);
});

test('variantes régionales, écritures et anciens codes', () => {
  expect(pickMessages([locale('pt', 'BR')])).toBe(catalog['pt-BR']);
  expect(pickMessages([locale('pt', 'PT')])).toBe(catalog.pt);
  expect(pickMessages([locale('fr', 'CA')])).toBe(catalog.fr);
  expect(pickMessages([locale('zh', 'CN', 'Hans')])).toBe(catalog['zh-Hans']);
  expect(pickMessages([locale('zh', 'US', 'Hant')])).toBe(catalog['zh-Hant']);
  expect(pickMessages([locale('zh', 'TW')])).toBe(catalog['zh-Hant']);
  expect(pickMessages([locale('zh', 'SG')])).toBe(catalog['zh-Hans']);
  expect(pickMessages([locale('nb', 'NO')])).toBe(catalog.nb);
  expect(pickMessages([locale('no', 'NO')])).toBe(catalog.nb);
  expect(pickMessages([locale('iw', 'IL')])).toBe(catalog.he);
  expect(pickMessages([locale('in', 'ID')])).toBe(catalog.id);
});

function leaves(value: unknown, path = ''): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) => leaves(child, `${path}.${key}`));
}

test.each(Object.keys(catalog))('%s : mêmes textes que l’anglais, tous remplis', (tag) => {
  const reference = leaves(en);
  const translated = new Map(leaves(catalog[tag]));
  expect([...translated.keys()].sort()).toEqual(reference.map(([path]) => path).sort());
  for (const [path, text] of translated) expect(`${path}=${text.trim()}`).not.toBe(`${path}=`);
  expect(catalog[tag].strings.server.insecureBody).toContain('{host}');
  expect(catalog[tag].strings.server.disclaimer).toContain('Folikko');
  expect(catalog[tag].probe.notKavita).toContain('Kavita');
});
