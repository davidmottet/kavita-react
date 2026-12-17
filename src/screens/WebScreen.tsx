import NetInfo from '@react-native-community/netinfo';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  AppState,
  BackHandler,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView, type WebViewNavigation } from 'react-native-webview';

import { ErrorView } from '../components/ErrorView';
import { KeepAwake } from '../components/KeepAwake';
import { OfflineBanner } from '../components/OfflineBanner';
import { classifyLoadError, isNetworkError, type LoadError } from '../lib/loadError';
import {
  decideNavigation,
  INITIAL_PHASE,
  isExternalUrl,
  isLoginUrl,
  isOnServer,
  isReaderUrl,
  settlePhase,
} from '../lib/navigation';
import { PAGE_SCRIPT, ROUTE_SCRIPT } from '../lib/pageScript';
import { isServerSilent } from '../lib/validateServer';
import { strings } from '../strings';
import { colors } from '../theme';

/** Sans cela, iOS attend 60 s avant de signaler un serveur muet (Kavita du LAN vu de l'extérieur). */
const SILENCE_TIMEOUT_MS = 15_000;
const CRASH_WINDOW_MS = 60_000;
const MAX_CRASHES = 3;

type Props = { server: string; onChangeServer: () => void };

async function openExternal(url: string) {
  if (!isExternalUrl(url)) return;
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert(strings.web.linkFailed);
  }
}

export function WebScreen({ server, onChangeServer }: Props) {
  const insets = useSafeAreaInsets();
  const webView = useRef<WebView<object>>(null);
  const phase = useRef(INITIAL_PHASE);
  const crashes = useRef<number[]>([]);

  // Changer `key` recrée la WebView : seul recours après un plantage du moteur sur Android.
  const [session, setSession] = useState({ key: 0, url: server });
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<LoadError | null>(null);
  // Page du serveur qui n'est pas Kavita (404 du proxy, autre appli) : il faut pouvoir en sortir.
  const [foreign, setForeign] = useState(false);
  const [page, setPage] = useState({ url: server, canGoBack: false });

  const reading = ready && !error && isReaderUrl(page.url, server);
  const showServerBar = 
    ready && !error && (foreign || isLoginUrl(page.url, server) || !isOnServer(page.url, server));

  const restart = useCallback(() => {
    phase.current = INITIAL_PHASE;
    setError(null);
    setReady(false);
    setForeign(false);
    setSession(({ key }) => ({
      key: key + 1,
      // On revient à la page en cours, sauf au milieu d'une authentification, qui ne se reprend pas.
      url: isReaderUrl(page.url, server) ? page.url : server,
    }));
  }, [page.url, server]);

  const recoverFromCrash = () => {
    const now = Date.now();
    crashes.current = [...crashes.current.filter((time) => now - time < CRASH_WINDOW_MS), now];
    if (crashes.current.length >= MAX_CRASHES) {
      crashes.current = [];
      setError({ kind: 'crashed' });
    } else {
      restart();
    }
  };

  const handleNavigation = (event: WebViewNavigation) => {
    if (!/^https?:/i.test(event.url)) return;
    const before = phase.current;
    // Android ne soumet pas les formulaires POST à decideNavigation : un livre piégé pourrait ainsi
    // afficher une fausse page de connexion. On revient au serveur.
    if (!before.active && !isOnServer(event.url, server)) {
      webView.current?.stopLoading();
      restart();
      return;
    }
    if (!event.loading) phase.current = settlePhase(event.url, server, before);

    // Après connexion, « Retour » repasserait par /login, qui renvoie aussitôt à l'accueil.
    const signedIn =
      isOnServer(event.url, server) &&
      !isLoginUrl(event.url, server) &&
      (isLoginUrl(page.url, server) || (before.leftServer && !phase.current.active));
    const resetHistory = signedIn && Platform.OS === 'android';
    if (resetHistory) webView.current?.clearHistory?.();
    setPage({ url: event.url, canGoBack: event.canGoBack && !resetHistory });
  };

  // Kavita change de page sans recharger le document : le zoom autorisé doit suivre la route.
  useEffect(() => {
    webView.current?.injectJavaScript(ROUTE_SCRIPT);
  }, [page.url]);

  useEffect(() => {
    if (ready || error) return;
    let cancelled = false;
    void isServerSilent(server, SILENCE_TIMEOUT_MS).then((silent) => {
      if (silent && !cancelled) setError({ kind: 'timeout' });
    });
    return () => {
      cancelled = true;
    };
  }, [error, ready, server, session.key]);

  // Nouvel essai automatique au retour du réseau ou de l'appli au premier plan.
  useEffect(() => {
    if (!error || !isNetworkError(error)) return;
    let initial = true; // NetInfo émet aussitôt l'état courant, qui n'est pas un changement.
    const unsubscribe = NetInfo.addEventListener((state) => {
      if (!initial && state.isConnected) restart();
      initial = false;
    });
    const appState = AppState.addEventListener('change', (state) => {
      if (state === 'active') restart();
    });
    return () => {
      unsubscribe();
      appState.remove();
    };
  }, [error, restart]);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (error || !page.canGoBack) return false;
      webView.current?.goBack();
      return true;
    });
    return () => subscription.remove();
  }, [error, page.canGoBack]);

  return (
    <KeyboardAvoidingView
      behavior="padding"
      enabled={Platform.OS === 'android'}
      // La marge basse est déjà appliquée plus bas : ne pas la compter deux fois.
      keyboardVerticalOffset={-insets.bottom}
      style={styles.screen}
    >
      <View
        style={[
          styles.screen,
          {
            paddingTop: insets.top,
            paddingBottom: insets.bottom,
            paddingLeft: insets.left,
            paddingRight: insets.right,
          },
        ]}
      >
        {error ? (
          <ErrorView error={error} server={server} onRetry={restart} onChangeServer={onChangeServer} />
        ) : (
          <View style={styles.screen}>
            <WebView<object>
              key={session.key}
              ref={webView}
              source={{ uri: session.url }}
              style={styles.web}
              // Le filtrage est fait par decideNavigation : tous les schémas doivent y parvenir.
              originWhitelist={['*']}
              onShouldStartLoadWithRequest={(request) => {
                const decision = decideNavigation(request, server, phase.current);
                phase.current = decision.phase;
                if (decision.action === 'external') void openExternal(request.url);
                return decision.action === 'allow';
              }}
              onOpenWindow={({ nativeEvent: { targetUrl } }) => {
                const { action } = decideNavigation({ url: targetUrl }, server, { active: false, leftServer: false });
                if (action === 'external') void openExternal(targetUrl);
                // Même serveur : on reste ici, le navigateur n'est pas connecté à Kavita.
                else if (action === 'allow' && isOnServer(targetUrl, server)) {
                  // Chargement complet : un proxy à la session expirée peut demander à se reconnecter.
                  phase.current = INITIAL_PHASE;
                  webView.current?.injectJavaScript(`location.href = ${JSON.stringify(targetUrl)}; true;`);
                }
              }}
              onNavigationStateChange={handleNavigation}
              injectedJavaScript={PAGE_SCRIPT}
              onMessage={({ nativeEvent: { data } }) => setForeign(data === 'foreign')}
              onLoadEnd={() => setReady(true)}
              onError={(event) => {
                event.preventDefault();
                const { code, description } = event.nativeEvent;
                void NetInfo.fetch().then((state) =>
                  setError(classifyLoadError(code, description, state.isConnected !== false)),
                );
              }}
              renderError={() => <View style={styles.cover} />}
              onHttpError={({ nativeEvent: { statusCode } }) => {
                if (statusCode >= 500) setError({ kind: 'server', detail: `HTTP ${statusCode}` });
                // Un 4xx peut être la page de connexion d'un proxy : on la laisse, avec la barre.
                else setForeign(true);
              }}
              onContentProcessDidTerminate={recoverFromCrash}
              onRenderProcessGone={recoverFromCrash}
              domStorageEnabled
              thirdPartyCookiesEnabled
              // Kavita joue une vidéo cachée contre la veille ; sans cela iOS l'ouvrirait en plein écran.
              allowsInlineMediaPlayback
              allowsFullscreenVideo
              // Le geste de bord entrerait en conflit avec le balayage des pages.
              allowsBackForwardNavigationGestures={!reading}
              bounces={false}
              overScrollMode="never"
              webviewDebuggingEnabled={__DEV__}
            />
            {!ready && (
              <View style={styles.cover}>
                <ActivityIndicator accessibilityLabel={strings.web.loading} color={colors.accent} size="large" />
              </View>
            )}
            <OfflineBanner />
          </View>
        )}
        {showServerBar && (
          <View style={styles.bar}>
            <Text numberOfLines={1} style={styles.host}>
              {new URL(isOnServer(page.url, server) ? server : page.url).host}
            </Text>
            <Pressable accessibilityRole="button" hitSlop={8} onPress={restart}>
              <Text style={styles.change}>{strings.web.reload}</Text>
            </Pressable>
            <Pressable accessibilityRole="button" hitSlop={8} onPress={onChangeServer}>
              <Text style={styles.change}>{strings.web.changeServer}</Text>
            </Pressable>
          </View>
        )}
        {reading && <KeepAwake />}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  web: { flex: 1, backgroundColor: colors.background },
  cover: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    minHeight: 48,
    paddingHorizontal: 16,
    backgroundColor: colors.surface,
  },
  host: { color: colors.muted, flex: 1, fontSize: 14 },
  change: { color: colors.accent, fontSize: 15, fontWeight: '600' },
});
