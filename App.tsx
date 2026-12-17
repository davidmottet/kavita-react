import NetInfo from '@react-native-community/netinfo';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { clearServer, loadServer, saveServer } from './src/lib/storage';
import { ServerScreen } from './src/screens/ServerScreen';
import { WebScreen } from './src/screens/WebScreen';

// Seul l'état de la connexion nous intéresse : inutile d'interroger un serveur de Google.
NetInfo.configure({ reachabilityShouldRun: () => false });

void SplashScreen.preventAutoHideAsync().catch(() => {});

type State = { loading: true } | { loading: false; server: string | null; lastServer: string };

export default function App() {
  const [state, setState] = useState<State>({ loading: true });

  useEffect(() => {
    void loadServer().then((server) => {
      setState({ loading: false, server, lastServer: server ?? '' });
      SplashScreen.hide();
    });
  }, []);

  if (state.loading) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {state.server ? (
        <WebScreen
          key={state.server}
          server={state.server}
          onChangeServer={() => {
            void clearServer().catch(() => {});
            setState({ loading: false, server: null, lastServer: state.server ?? '' });
          }}
        />
      ) : (
        <ServerScreen
          initialUrl={state.lastServer}
          onConnect={async (url) => {
            await saveServer(url);
            setState({ loading: false, server: url, lastServer: url });
          }}
        />
      )}
    </SafeAreaProvider>
  );
}
