import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/theme/theme';

type TurnGateOverlayProps = {
  playerNumber: number;
  nextPlayerNumber?: number;
  title?: string;
  hint?: string;
  accentColor?: string;
  turnKey?: string | number;
  enabled?: boolean;
  onDismiss?: () => void;
};

function isTestEnvironment() {
  return (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env?.NODE_ENV === 'test';
}

export function TurnGateOverlay({
  playerNumber,
  nextPlayerNumber,
  title = '이번 차례',
  hint = '화면을 터치하면 시작합니다.',
  accentColor = colors.mint,
  turnKey,
  enabled = !isTestEnvironment(),
  onDismiss,
}: TurnGateOverlayProps) {
  const [visible, setVisible] = useState(enabled);
  const scale = useRef(new Animated.Value(0.92)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const turnIdentity = `${playerNumber}-${turnKey ?? ''}`;

  useEffect(() => {
    if (!enabled) {
      setVisible(false);
      return;
    }

    setVisible(true);
    scale.setValue(0.92);
    opacity.setValue(0);

    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 160,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        friction: 7,
        tension: 120,
        useNativeDriver: true,
      }),
    ]).start();
  }, [enabled, opacity, scale, turnIdentity]);

  if (!enabled || !visible) {
    return null;
  }

  const dismiss = () => {
    setVisible(false);
    onDismiss?.();
  };

  return (
    <Pressable
      accessibilityLabel={`${playerNumber}번 차례 시작`}
      accessibilityRole="button"
      onPress={dismiss}
      style={styles.overlay}
      testID="turn-gate-overlay"
    >
      <Animated.View style={[styles.card, { opacity, transform: [{ scale }] }]}>
        <Text style={styles.title}>{title}</Text>
        <Text style={[styles.playerNumber, { color: accentColor }]}>{`${playerNumber}번`}</Text>
        {nextPlayerNumber ? <Text style={styles.nextText}>{`다음 ${nextPlayerNumber}번`}</Text> : null}
        <View style={[styles.pulseRing, { borderColor: accentColor }]} />
        <Text style={styles.hint}>{hint}</Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 40,
    elevation: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(6,9,20,0.82)',
    padding: spacing.lg,
  },
  card: {
    width: '100%',
    minHeight: 330,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.18)',
    borderRadius: radius.xl,
    backgroundColor: 'rgba(16,19,31,0.92)',
    padding: spacing.xl,
    gap: spacing.sm,
    shadowColor: colors.coral,
    shadowOpacity: 0.35,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 0 },
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  playerNumber: {
    fontSize: 126,
    fontWeight: '900',
    letterSpacing: 0,
    lineHeight: 138,
    textAlign: 'center',
  },
  nextText: {
    color: colors.mutedText,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0,
    textAlign: 'center',
  },
  pulseRing: {
    width: 96,
    height: 8,
    borderTopWidth: 3,
    borderRadius: 999,
    opacity: 0.78,
    marginTop: spacing.xs,
  },
  hint: {
    color: colors.yellow,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
});
