import { PAGE_SCRIPT, ROUTE_SCRIPT } from '../lib/pageScript';

/** Exécute les scripts dans un document minimal et renvoie le viewport après chaque route. */
function viewports(paths: string[], isKavita = true) {
  const viewport = { content: 'origine' };
  const location = { pathname: paths[0] };
  const window: Record<string, unknown> = { ReactNativeWebView: { postMessage: jest.fn() } };
  const document = {
    querySelector: (selector: string) => (selector === 'app-root' ? isKavita || null : viewport),
    createElement: () => ({}),
    head: { appendChild: jest.fn() },
    addEventListener: jest.fn(),
  };
  const run = (script: string) => new Function('window', 'document', 'location', script)(window, document, location);
  run(PAGE_SCRIPT);
  return paths.map((path) => {
    location.pathname = path;
    run(ROUTE_SCRIPT);
    return viewport.content;
  });
}

test('zoom bloqué partout sauf dans un lecteur, et rétabli à la sortie', () => {
  const [login, reader, home] = viewports(['/login', '/kavita/library/1/series/2/manga/3', '/home']);
  expect(login).toContain('maximum-scale=1');
  expect(reader).not.toContain('maximum-scale');
  expect(home).toContain('maximum-scale=1');
});

test('ne touche pas aux pages étrangères', () => {
  expect(viewports(['/'], false)).toEqual(['origine']);
});
