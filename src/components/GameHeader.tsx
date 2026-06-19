import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/theme/theme';

type GameHeaderProps = {
  gameName: string;
  currentPlayerNumber?: number;
  nextPlayerNumber?: number;
  onMenuPress: () => void;
};

export function GameHeader({ gameName, onMenuPress }: GameHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.gameInfo}>
        <Text style={styles.gameName} numberOfLines={1}>
          {gameName}
        </Text>
      </View>
      <Pressable accessibilityRole="button" onPress={onMenuPress} style={({ pressed }) => [styles.menuButton, pressed ? styles.pressed : null]}>
        <Text style={styles.menuButtonText}>메뉴</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: spacing.sm,
  },
  gameInfo: {
    flex: 1,
  },
  gameName: {
    color: colors.text,
    fontSize: 21,
    fontWeight: '900',
    letterSpacing: 0,
  },
  menuButton: {
    minWidth: 62,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceStrong,
    paddingHorizontal: spacing.md,
  },
  menuButtonText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0,
  },
  pressed: {
    opacity: 0.78,
  },
});
