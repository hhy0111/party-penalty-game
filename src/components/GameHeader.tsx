import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/theme/theme';

type GameHeaderProps = {
  gameName: string;
  currentPlayerNumber?: number;
  nextPlayerNumber?: number;
  onMenuPress?: () => void;
};

export function GameHeader({ gameName, currentPlayerNumber, nextPlayerNumber, onMenuPress }: GameHeaderProps) {
  return (
    <View style={styles.header}>
      <View style={styles.gameInfo}>
        <Text style={styles.gameName} numberOfLines={1}>
          {gameName}
        </Text>
        <View style={styles.turnRow}>
          <Text style={styles.turnText}>
            현재 {currentPlayerNumber ? `${currentPlayerNumber}번` : '-'}
          </Text>
          <Text style={styles.turnDivider}>/</Text>
          <Text style={styles.turnText}>
            다음 {nextPlayerNumber ? `${nextPlayerNumber}번` : '-'}
          </Text>
        </View>
      </View>
      <Pressable accessibilityRole="button" onPress={onMenuPress} style={({ pressed }) => [styles.menuButton, pressed ? styles.pressed : null]}>
        <Text style={styles.menuButtonText}>메뉴</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: spacing.md,
  },
  gameInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  gameName: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 0,
  },
  turnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  turnText: {
    color: colors.mutedText,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0,
  },
  turnDivider: {
    color: colors.border,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0,
  },
  menuButton: {
    minWidth: 68,
    minHeight: 48,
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
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0,
  },
  pressed: {
    opacity: 0.78,
  },
});
