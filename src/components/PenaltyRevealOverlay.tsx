import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { releaseEffectSources } from '@/assets/releaseAssets';
import { colors, radius, spacing } from '@/theme/theme';

type PenaltyRevealOverlayProps = {
  playerNumber: number | null;
};

function isTestEnvironment() {
  return (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env?.NODE_ENV === 'test';
}

export function PenaltyRevealOverlay({ playerNumber }: PenaltyRevealOverlayProps) {
  const pop = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (playerNumber === null || isTestEnvironment()) {
      return undefined;
    }

    pop.setValue(0);
    spin.setValue(0);

    const animation = Animated.parallel([
      Animated.spring(pop, {
        toValue: 1,
        friction: 5,
        tension: 90,
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.timing(spin, {
          toValue: 1,
          duration: 900,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ),
    ]);

    animation.start();
    return () => animation.stop();
  }, [playerNumber, pop, spin]);

  if (playerNumber === null) {
    return null;
  }

  const scale = isTestEnvironment() ? 1 : pop.interpolate({ inputRange: [0, 1], outputRange: [0.72, 1] });
  const opacity = isTestEnvironment() ? 1 : pop.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const beamOpacity = isTestEnvironment() ? 0.74 : pop.interpolate({ inputRange: [0, 1], outputRange: [0, 0.74] });
  const burstOpacity = isTestEnvironment() ? 0.58 : pop.interpolate({ inputRange: [0, 1], outputRange: [0, 0.58] });
  const rotation = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <View pointerEvents="auto" testID="penalty-reveal-overlay" style={styles.overlay}>
      <Animated.View style={[styles.sideShade, styles.sideShadeLeft, { opacity }]} />
      <Animated.View style={[styles.sideShade, styles.sideShadeRight, { opacity }]} />
      <Animated.View style={[styles.beam, { opacity: beamOpacity, transform: [{ scale }] }]} testID="penalty-reveal-beam" />
      <Animated.View style={[styles.beamCore, { opacity: beamOpacity, transform: [{ scale }] }]} />
      <Animated.View style={[styles.floorGlow, { opacity, transform: [{ scale }] }]} />
      <Animated.Image
        resizeMode="contain"
        source={releaseEffectSources.resultBurst}
        style={[styles.burst, { opacity: burstOpacity, transform: [{ rotate: rotation }, { scale }] }]}
        testID="penalty-reveal-burst"
      />
      <Animated.View style={[styles.shockRing, styles.shockRingOuter, { opacity, transform: [{ scale }] }]} />
      <Animated.View style={[styles.shockRing, styles.shockRingInner, { opacity, transform: [{ scale }] }]} />
      <Animated.View style={[styles.hitRay, styles.hitRayA, { opacity }]} />
      <Animated.View style={[styles.hitRay, styles.hitRayB, { opacity }]} />
      <Animated.View style={[styles.card, { opacity, transform: [{ scale }] }]}>
        <Text style={styles.eyebrow}>걸렸어요!</Text>
        <Text style={styles.targetLabel}>벌칙 대상</Text>
        <Text style={styles.playerNumber}>{playerNumber}번</Text>
        <Text style={styles.hint}>잠시 후 결과로 이동합니다</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 100,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(16,19,31,0.88)',
    padding: spacing.lg,
  },
  sideShade: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: '32%',
    backgroundColor: 'rgba(0,0,0,0.28)',
  },
  sideShadeLeft: {
    left: 0,
  },
  sideShadeRight: {
    right: 0,
  },
  beam: {
    position: 'absolute',
    top: -80,
    width: 230,
    height: '125%',
    borderRadius: 999,
    backgroundColor: 'rgba(32,208,182,0.20)',
    borderWidth: 3,
    borderColor: 'rgba(178,255,239,0.24)',
  },
  beamCore: {
    position: 'absolute',
    top: -90,
    width: 84,
    height: '128%',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  floorGlow: {
    position: 'absolute',
    bottom: '19%',
    width: 270,
    height: 72,
    borderRadius: 999,
    borderWidth: 4,
    borderColor: 'rgba(32,208,182,0.72)',
    backgroundColor: 'rgba(32,208,182,0.18)',
  },
  burst: {
    position: 'absolute',
    width: 320,
    height: 320,
  },
  shockRing: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 4,
  },
  shockRingOuter: {
    width: 350,
    height: 350,
    borderColor: 'rgba(255,77,109,0.52)',
  },
  shockRingInner: {
    width: 260,
    height: 260,
    borderColor: 'rgba(255,220,94,0.56)',
  },
  hitRay: {
    position: 'absolute',
    width: 5,
    height: 420,
    borderRadius: 999,
    backgroundColor: 'rgba(255,220,94,0.30)',
  },
  hitRayA: {
    transform: [{ rotate: '42deg' }],
  },
  hitRayB: {
    transform: [{ rotate: '-42deg' }],
  },
  card: {
    minWidth: 250,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.yellow,
    borderRadius: radius.xl,
    backgroundColor: 'rgba(24,28,42,0.97)',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
    gap: spacing.xs,
  },
  eyebrow: {
    color: colors.coral,
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  targetLabel: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  playerNumber: {
    color: colors.yellow,
    fontSize: 86,
    fontWeight: '900',
    letterSpacing: 0,
    lineHeight: 96,
    textAlign: 'center',
  },
  hint: {
    color: colors.mutedText,
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0,
    textAlign: 'center',
  },
});
