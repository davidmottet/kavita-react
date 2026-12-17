import { useState } from 'react';
import { Alert, KeyboardAvoidingView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '../components/Button';
import { isPrivateHost, parseServerInput } from '../lib/serverUrl';
import { validateServer, type ValidationResult } from '../lib/validateServer';
import { probeMessages, strings } from '../strings';
import { colors } from '../theme';

type Props = { initialUrl: string; onConnect: (url: string) => Promise<void> };
type Failure = { message: string; url?: string };

function confirmInsecure(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert(
      strings.server.insecureTitle,
      strings.server.insecureBody(new URL(url).host),
      [
        { text: strings.server.cancel, style: 'cancel', onPress: () => resolve(false) },
        { text: strings.server.continueAnyway, onPress: () => resolve(true) },
      ],
      { onDismiss: () => resolve(false) },
    );
  });
}

function describe(result: Extract<ValidationResult, { ok: false }>): string {
  const message = probeMessages[result.reason];
  return result.reason === 'httpError' ? `${message} (HTTP ${result.status}).` : message;
}

export function ServerScreen({ initialUrl, onConnect }: Props) {
  const insets = useSafeAreaInsets();
  const [text, setText] = useState(initialUrl);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<Failure | null>(null);

  const connect = async (url: string) => {
    // HTTP vers un hôte public : seulement si l'utilisateur a lui-même écrit http://.
    const askedForHttp = parseServerInput(text)?.[0]?.startsWith('http:');
    if (url.startsWith('http:') && !askedForHttp && !isPrivateHost(url) && !(await confirmInsecure(url))) return;
    try {
      await onConnect(url);
    } catch {
      setFailure({ message: strings.server.saveFailed });
    }
  };

  const submit = async () => {
    if (busy) return;
    const candidates = parseServerInput(text);
    if (!candidates) {
      setFailure({ message: strings.server.invalid });
      return;
    }

    setBusy(true);
    setFailure(null);
    try {
      const result = await validateServer(candidates);
      if (!result.ok) {
        setFailure({ message: describe(result), url: result.url });
        return;
      }
      await connect(result.url);
    } finally {
      setBusy(false);
    }
  };

  const bypassUrl = failure?.url;

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + 24,
            paddingBottom: insets.bottom + 24,
            paddingLeft: insets.left + 24,
            paddingRight: insets.right + 24,
          },
        ]}
      >
        <View style={styles.column}>
          <Text accessibilityRole="header" style={styles.title}>
            {strings.server.title}
          </Text>
          <Text style={styles.intro}>{strings.server.intro}</Text>
          <TextInput
            accessibilityLabel={strings.server.label}
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect={false}
            autoFocus={!initialUrl}
            editable={!busy}
            inputMode="url"
            keyboardAppearance="dark"
            onChangeText={(value) => {
              setText(value);
              setFailure(null);
            }}
            onSubmitEditing={submit}
            placeholder={strings.server.placeholder}
            placeholderTextColor={colors.muted}
            returnKeyType="go"
            spellCheck={false}
            style={[styles.input, failure && styles.inputError]}
            value={text}
          />
          {failure && (
            <Text accessibilityLiveRegion="polite" accessibilityRole="alert" style={styles.error}>
              {failure.message}
            </Text>
          )}
          <Button label={busy ? strings.server.checking : strings.server.submit} onPress={submit} disabled={busy} />
          {bypassUrl && (
            <Button label={strings.server.continueAnyway} onPress={() => connect(bypassUrl)} disabled={busy} secondary />
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, justifyContent: 'center', alignItems: 'center' },
  column: { width: '100%', maxWidth: 420, gap: 14 },
  title: { color: colors.text, fontSize: 28, fontWeight: '700' },
  intro: { color: colors.muted, fontSize: 16, lineHeight: 23, marginBottom: 6 },
  input: {
    minHeight: 50,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 17,
    paddingHorizontal: 14,
  },
  inputError: { borderColor: colors.error },
  error: { color: colors.error, fontSize: 15, lineHeight: 21 },
});
