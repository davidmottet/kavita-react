import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Alert, Linking } from 'react-native';

import { validateServer } from '../lib/validateServer';
import { PRIVACY_URL } from '../links';
import { ServerScreen } from '../screens/ServerScreen';

jest.mock('../lib/validateServer');
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const validate = jest.mocked(validateServer);
const onConnect = jest.fn(async () => {});
const submit = async (text: string) => {
  await render(<ServerScreen initialUrl="" onConnect={onConnect} />);
  await fireEvent.changeText(screen.getByLabelText('Adresse du serveur'), text);
  await fireEvent.press(screen.getByText('Se connecter'));
  await act(async () => {});
};

beforeEach(() => {
  jest.clearAllMocks();
  // L'utilisateur répond « Annuler ».
  jest.spyOn(Alert, 'alert').mockImplementation((_title, _body, buttons) => buttons?.[0]?.onPress?.());
});

test('connecte un serveur valide', async () => {
  validate.mockResolvedValue({ ok: true, url: 'https://k.fr/' });
  await submit('k.fr');
  expect(onConnect).toHaveBeenCalledWith('https://k.fr/');
});

test('saisie invalide : aucun appel réseau', async () => {
  await submit('deux mots');
  expect(screen.getByText(/Adresse invalide/)).toBeTruthy();
  expect(validate).not.toHaveBeenCalled();
});

test.each(['k.fr', 'https://k.fr', 'http://k.fr'])('%s vers un hôte public en HTTP : confirmation exigée', async (text) => {
  validate.mockResolvedValue({ ok: true, url: 'http://k.fr/' });
  await submit(text);
  expect(Alert.alert).toHaveBeenCalled();
  expect(onConnect).not.toHaveBeenCalled();
});

test.each(['http://nas.local', '192.168.1.10:5000'])('%s sur le réseau local en HTTP : pas de confirmation', async (text) => {
  const url = text.startsWith('http') ? 'http://nas.local/' : 'http://192.168.1.10:5000/';
  validate.mockResolvedValue({ ok: true, url });
  await submit(text);
  expect(onConnect).toHaveBeenCalledWith(url);
});

test('« Continuer quand même » demande aussi confirmation en HTTP', async () => {
  validate.mockResolvedValue({ ok: false, reason: 'protected', status: 401, url: 'http://k.fr/' });
  await submit('k.fr');
  await fireEvent.press(screen.getByText('Continuer quand même'));
  expect(Alert.alert).toHaveBeenCalled();
  expect(onConnect).not.toHaveBeenCalled();
});

test('la politique de confidentialité s’ouvre depuis l’écran du serveur', async () => {
  const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  await render(<ServerScreen initialUrl="" onConnect={jest.fn()} />);
  await fireEvent.press(screen.getByText('Politique de confidentialité'));
  expect(open).toHaveBeenCalledWith(PRIVACY_URL);
  expect(screen.getByText(/client non officiel/)).toBeTruthy();
});

test('pas de « Continuer quand même » vers un site qui n’est pas Kavita', async () => {
  validate.mockResolvedValue({ ok: false, reason: 'notKavita', url: 'https://exemple.fr/' });
  await submit('exemple.fr');
  expect(screen.getByText(/ce n'est pas Kavita/)).toBeTruthy();
  expect(screen.queryByText('Continuer quand même')).toBeNull();
});
