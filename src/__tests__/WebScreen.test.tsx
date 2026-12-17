import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Linking } from 'react-native';

import { WebScreen } from '../screens/WebScreen';

type Handlers = Record<string, (event?: unknown) => unknown> & { source: { uri: string } };
const mockWebView: { props: Handlers | null; injected: string[] } = { props: null, injected: [] };
const mockKeepAwake = jest.fn();
let mockNetListener: ((state: { isConnected: boolean }) => void) | null = null;

jest.mock('react-native-webview', () => {
  const { useImperativeHandle } = jest.requireActual('react');
  return {
    WebView: (props: Handlers & { ref: unknown }) => {
      mockWebView.props = props;
      useImperativeHandle(props.ref, () => ({
        goBack: jest.fn(),
        stopLoading: jest.fn(),
        injectJavaScript: (script: string) => mockWebView.injected.push(script),
      }));
      return null;
    },
  };
});
jest.mock('expo-keep-awake', () => ({ useKeepAwake: () => mockKeepAwake() }));
jest.mock('@react-native-community/netinfo', () => ({
  __esModule: true,
  default: {
    fetch: async () => ({ isConnected: true }),
    addEventListener: (listener: (state: { isConnected: boolean }) => void) => {
      mockNetListener = listener;
      listener({ isConnected: false });
      return () => (mockNetListener = null);
    },
  },
  useNetInfo: () => ({ isConnected: true }),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 50, bottom: 30, left: 0, right: 0 }),
}));

const SERVER = 'https://k.fr/';
const READER = `${SERVER}library/1/series/2/manga/3`;
const emit = (name: string, event?: unknown) => act(async () => void mockWebView.props?.[name]?.(event));
const visit = (url: string) => emit('onNavigationStateChange', { url, loading: false, canGoBack: true });
const fail = (code: number) =>
  emit('onError', { preventDefault: jest.fn(), nativeEvent: { code, description: 'échec' } });

beforeEach(async () => {
  jest.clearAllMocks();
  mockWebView.injected = [];
  globalThis.fetch = jest.fn(async () => ({ status: 200, url: SERVER, text: async () => 'Ok' })) as unknown as typeof fetch;
  await render(<WebScreen server={SERVER} onChangeServer={jest.fn()} />);
  await emit('onLoadEnd');
  mockWebView.injected = [];
});

test('écran gardé allumé seulement dans un lecteur', async () => {
  await visit(`${SERVER}home`);
  expect(mockKeepAwake).not.toHaveBeenCalled();
  await visit(READER);
  expect(mockKeepAwake).toHaveBeenCalled();
});

test('changement de serveur proposé sur la page de connexion uniquement', async () => {
  await visit(`${SERVER}home`);
  expect(screen.queryByText('Changer de serveur')).toBeNull();
  await visit(`${SERVER}login`);
  expect(screen.getByText('Changer de serveur')).toBeTruthy();
});

test('hors ligne : erreur, puis reprise de la page lue au retour du réseau', async () => {
  await visit(READER);
  await fail(-1009);
  expect(screen.getByText('Vous êtes hors ligne')).toBeTruthy();
  await act(async () => mockNetListener?.({ isConnected: true }));
  expect(screen.queryByText('Vous êtes hors ligne')).toBeNull();
  expect(mockWebView.props?.source.uri).toBe(READER);
});

test('certificat refusé : pas de nouvel essai automatique, mais un bouton', async () => {
  await fail(-1202);
  expect(screen.getByText('Certificat HTTPS refusé')).toBeTruthy();
  expect(mockNetListener).toBeNull();
  await fireEvent.press(screen.getByText('Réessayer'));
  expect(screen.queryByText('Certificat HTTPS refusé')).toBeNull();
});

test('un 502 masque la page, un 403 la laisse visible', async () => {
  await emit('onHttpError', { nativeEvent: { statusCode: 403 } });
  expect(screen.queryByText('Le serveur est en erreur')).toBeNull();
  await emit('onHttpError', { nativeEvent: { statusCode: 502 } });
  expect(screen.getByText('Le serveur est en erreur')).toBeTruthy();
});

test('liens _blank : Kavita reste dans l’appli, le reste part au navigateur', async () => {
  const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  await emit('onOpenWindow', { nativeEvent: { targetUrl: `${SERVER}library/1/series/2` } });
  expect(mockWebView.injected).toHaveLength(1);
  expect(open).not.toHaveBeenCalled();
  await emit('onOpenWindow', { nativeEvent: { targetUrl: 'https://anilist.co/manga/1' } });
  expect(open).toHaveBeenCalledWith('https://anilist.co/manga/1');
});

test('plantages répétés : on arrête de recharger', async () => {
  await emit('onContentProcessDidTerminate');
  await emit('onContentProcessDidTerminate');
  expect(screen.queryByText('La page plante à répétition')).toBeNull();
  await emit('onContentProcessDidTerminate');
  expect(screen.getByText('La page plante à répétition')).toBeTruthy();
});

test('page étrangère ou 4xx sur l’adresse du serveur : on peut en sortir', async () => {
  await visit(SERVER);
  expect(screen.queryByText('Changer de serveur')).toBeNull();
  await emit('onMessage', { nativeEvent: { data: 'foreign' } });
  expect(screen.getByText('Changer de serveur')).toBeTruthy();
  await emit('onMessage', { nativeEvent: { data: 'kavita' } });
  expect(screen.queryByText('Changer de serveur')).toBeNull();
  await emit('onHttpError', { nativeEvent: { statusCode: 404 } });
  expect(screen.getByText('Recharger')).toBeTruthy();
});

test('page externe arrivée sans contrôle (POST sur Android) : retour au serveur', async () => {
  await visit(`${SERVER}home`);
  await visit('https://pirate.example/');
  expect(screen.queryByText('pirate.example')).toBeNull();
  expect(mockWebView.props?.source.uri).toBe(SERVER);
});

test('pendant une connexion OIDC, la barre nomme le site réellement affiché', async () => {
  await visit(`${SERVER}login`);
  await act(async () => void mockWebView.props?.onShouldStartLoadWithRequest?.({ url: `${SERVER}oidc/login` }));
  await visit('https://auth.example/authorize');
  expect(screen.getByText('auth.example')).toBeTruthy();
  expect(mockWebView.props?.source.uri).toBe(SERVER);
});
