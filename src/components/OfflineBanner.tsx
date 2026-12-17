import { useNetInfo } from '@react-native-community/netinfo';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { strings } from '../strings';
import { colors } from '../theme';

const VISIBLE_MS = 4000;

/** Prévient de la coupure sans masquer la page : les planches déjà chargées restent lisibles. */
export function OfflineBanner() {
  const offline = useNetInfo().isConnected === false;
  return offline ? <Pill /> : null;
}

function Pill() {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), VISIBLE_MS);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;
  return (
    <View pointerEvents="none" style={styles.wrapper}>
      <Text accessibilityLiveRegion="polite" style={styles.pill}>
        {strings.web.offlineBanner}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { position: 'absolute', left: 0, right: 0, bottom: 24, alignItems: 'center' },
  pill: {
    color: colors.text,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 18,
    overflow: 'hidden',
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 14,
  },
});
