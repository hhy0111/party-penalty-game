import { type PropsWithChildren, useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import { releaseEffectSources, releaseGameArtSources } from '@/assets/releaseAssets';
import { colors, radius } from '@/theme/theme';

export type GameStageVariant =
  | 'roulette'
  | 'crocodile'
  | 'barrel'
  | 'bomb'
  | 'mission'
  | 'reaction'
  | 'king'
  | 'balance'
  | 'truth'
  | 'finger';

type GameStageProps = PropsWithChildren<{
  variant: GameStageVariant;
  active?: boolean;
  showArt?: boolean;
  showSpriteEffect?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
}>;

const variantPalettes: Record<GameStageVariant, { primary: string; secondary: string; wash: string }> = {
  roulette: { primary: colors.yellow, secondary: colors.coral, wash: 'rgba(255,220,94,0.14)' },
  crocodile: { primary: colors.mint, secondary: colors.yellow, wash: 'rgba(32,208,182,0.14)' },
  barrel: { primary: colors.coral, secondary: colors.yellow, wash: 'rgba(255,77,109,0.14)' },
  bomb: { primary: colors.coral, secondary: colors.yellow, wash: 'rgba(255,54,95,0.16)' },
  mission: { primary: colors.yellow, secondary: colors.mint, wash: 'rgba(255,220,94,0.13)' },
  reaction: { primary: colors.mint, secondary: colors.coral, wash: 'rgba(32,208,182,0.16)' },
  king: { primary: colors.yellow, secondary: colors.coral, wash: 'rgba(255,220,94,0.15)' },
  balance: { primary: colors.mint, secondary: colors.yellow, wash: 'rgba(32,208,182,0.13)' },
  truth: { primary: colors.coral, secondary: colors.mint, wash: 'rgba(255,77,109,0.13)' },
  finger: { primary: colors.mint, secondary: colors.yellow, wash: 'rgba(32,208,182,0.13)' },
};

const gameArtSources: Record<GameStageVariant, ImageSourcePropType> = releaseGameArtSources;

const effectSources: Record<GameStageVariant, ImageSourcePropType> = {
  roulette: releaseEffectSources.pulseRing,
  crocodile: releaseEffectSources.tapFlash,
  barrel: releaseEffectSources.finalPop,
  bomb: releaseEffectSources.resultBurst,
  mission: releaseEffectSources.pulseRing,
  reaction: releaseEffectSources.tapFlash,
  king: releaseEffectSources.penaltyBeam,
  balance: releaseEffectSources.pulseRing,
  truth: releaseEffectSources.resultBurst,
  finger: releaseEffectSources.finalPop,
};

function isTestEnvironment() {
  return (globalThis as { process?: { env?: { NODE_ENV?: string } } }).process?.env?.NODE_ENV === 'test';
}

export function GameStage({
  variant,
  active = true,
  showArt = true,
  showSpriteEffect = true,
  style,
  contentStyle,
  children,
}: GameStageProps) {
  return (
    <View testID={`game-stage-${variant}`} style={[styles.stage, style]}>
      <GameEffectLayer variant={variant} active={active} showSpriteEffect={showSpriteEffect} />
      {showArt ? (
        <View pointerEvents="none" style={styles.gameArtWrap}>
          <Image resizeMode="contain" source={gameArtSources[variant]} style={styles.gameArt} testID={`game-art-${variant}`} />
        </View>
      ) : null}
      <View style={[styles.content, contentStyle]}>{children}</View>
    </View>
  );
}

function GameEffectLayer({
  variant,
  active,
  showSpriteEffect,
}: {
  variant: GameStageVariant;
  active: boolean;
  showSpriteEffect: boolean;
}) {
  const pulse = useRef(new Animated.Value(0)).current;
  const sweep = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;
  const palette = variantPalettes[variant];

  useEffect(() => {
    if (!active || isTestEnvironment()) {
      return undefined;
    }

    pulse.setValue(0);
    sweep.setValue(0);
    float.setValue(0);

    const animation = Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(pulse, {
            toValue: 1,
            duration: 850,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(pulse, {
            toValue: 0,
            duration: 850,
            easing: Easing.in(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
        Animated.timing(sweep, {
          toValue: 1,
          duration: 2600,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(float, {
            toValue: 1,
            duration: 1300,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(float, {
            toValue: 0,
            duration: 1300,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
      ]),
    );

    animation.start();
    return () => animation.stop();
  }, [active, float, pulse, sweep]);

  const ringScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.82, 1.12] });
  const ringOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.34, 0.72] });
  const sweepRotation = sweep.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const sparkLift = float.interpolate({ inputRange: [0, 1], outputRange: [8, -8] });

  return (
    <View pointerEvents="none" testID={`game-effect-${variant}`} style={StyleSheet.absoluteFill}>
      <View style={[styles.wash, { backgroundColor: palette.wash }]} />
      <Animated.View
        style={[
          styles.outerRing,
          {
            borderColor: palette.primary,
            opacity: ringOpacity,
            transform: [{ scale: ringScale }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.innerRing,
          {
            borderColor: palette.secondary,
            opacity: ringOpacity,
            transform: [{ scale: ringScale }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.sweep,
          {
            backgroundColor: palette.primary,
            opacity: active ? 0.22 : 0.12,
            transform: [{ rotate: sweepRotation }],
          },
        ]}
      />
      {showSpriteEffect ? (
        <Animated.Image
          resizeMode="contain"
          source={effectSources[variant]}
          style={[
            styles.spriteEffect,
            {
              opacity: ringOpacity,
              transform: [{ scale: ringScale }, { translateY: sparkLift }],
            },
          ]}
        />
      ) : null}
      {sparkPositions.map((spark, index) => (
        <Animated.View
          key={`${variant}-${index}`}
          style={[
            styles.spark,
            {
              width: spark.size,
              height: spark.size,
              borderRadius: spark.size / 2,
              backgroundColor: index % 2 === 0 ? palette.primary : palette.secondary,
              left: spark.left,
              top: spark.top,
              opacity: active ? 0.82 : 0.36,
              transform: [{ translateY: sparkLift }],
            },
          ]}
        />
      ))}
    </View>
  );
}

const sparkPositions = [
  { left: '10%', top: '22%', size: 8 },
  { left: '84%', top: '18%', size: 6 },
  { left: '16%', top: '78%', size: 6 },
  { left: '78%', top: '72%', size: 9 },
  { left: '50%', top: '10%', size: 5 },
] as const;

const styles = StyleSheet.create({
  stage: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: radius.lg,
  },
  content: {
    position: 'relative',
    zIndex: 2,
  },
  gameArtWrap: {
    position: 'absolute',
    left: '18%',
    top: '8%',
    zIndex: 1,
    width: '64%',
    height: '76%',
  },
  gameArt: {
    width: '100%',
    height: '100%',
    opacity: 0.5,
  },
  wash: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  outerRing: {
    position: 'absolute',
    left: '8%',
    top: '8%',
    width: '84%',
    height: '84%',
    borderWidth: 3,
    borderRadius: 999,
  },
  innerRing: {
    position: 'absolute',
    left: '24%',
    top: '22%',
    width: '52%',
    height: '56%',
    borderWidth: 2,
    borderRadius: 999,
  },
  sweep: {
    position: 'absolute',
    left: '50%',
    top: '-12%',
    width: 4,
    height: '124%',
    borderRadius: 2,
  },
  spark: {
    position: 'absolute',
  },
  spriteEffect: {
    position: 'absolute',
    left: '20%',
    top: '10%',
    width: '60%',
    height: '80%',
  },
});
