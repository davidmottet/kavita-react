import { isPrivateHost, parseServerInput, toBaseUrl } from '../lib/serverUrl';

test('sans schéma, essaie HTTPS puis HTTP', () => {
  expect(parseServerInput(' 192.168.1.10:5000 ')).toEqual(['https://192.168.1.10:5000/', 'http://192.168.1.10:5000/']);
});

test('respecte le schéma et le sous-chemin, retire query et hash', () => {
  expect(parseServerInput('http://nas.lan/kavita?x=1#y')).toEqual(['http://nas.lan/kavita/']);
  expect(toBaseUrl('https://a.fr/kavita///')).toBe('https://a.fr/kavita/');
});

test.each(['', '   ', 'deux mots', 'ftp://a.fr', 'file:///etc/hosts', 'https://moi:secret@a.fr'])('refuse %p', (input) => {
  expect(parseServerInput(input)).toBeNull();
});

test.each([
  ['http://192.168.1.2/', true],
  ['http://172.31.0.1/', true],
  ['http://100.100.1.1/', true],
  ['http://nas/', true],
  ['http://nas.local:5000/', true],
  ['http://[fd00::1]/', true],
  ['http://172.32.0.1/', false],
  ['http://8.8.8.8/', false],
  ['http://kavita.exemple.fr/', false],
  ['http://local.exemple.fr/', false],
])('isPrivateHost(%s) = %s', (url, expected) => {
  expect(isPrivateHost(url)).toBe(expected);
});
