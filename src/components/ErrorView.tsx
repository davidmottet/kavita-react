import { ScrollView, StyleSheet, Text, View } from 'react-native';

import type { LoadError } from '../lib/loadError';
import { loadErrorMessages, strings } from '../strings';
import { colors } from '../theme';
import { Button } from './Button';

type Props = { error: LoadError; server: string; onRetry: () => void; onChangeServer: () => void };

export function ErrorView({ error, server, onRetry, onChangeServer }: Props) {
  const { title, body } = loadErrorMessages[error.kind];
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.column}>
        <Text accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
        <Text style={styles.body}>{body}</Text>
        <Text selectable style={styles.detail}>
          {server}
          {error.detail ? `\n${error.detail}` : ''}
        </Text>
        <Button label={strings.web.retry} onPress={onRetry} />
        <Button label={strings.web.changeServer} onPress={onChangeServer} secondary />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  column: { width: '100%', maxWidth: 420, gap: 14 },
  title: { color: colors.text, fontSize: 24, fontWeight: '700' },
  body: { color: colors.text, fontSize: 16, lineHeight: 23 },
  detail: { color: colors.muted, fontSize: 13, lineHeight: 19, marginBottom: 8 },
});
