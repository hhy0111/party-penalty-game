import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '@/theme/theme';

type HugeTurnDisplayProps = {
  label: string;
  playerNumber: number;
  accentColor?: string;
};

export function HugeTurnDisplay({ label, playerNumber, accentColor = colors.mint }: HugeTurnDisplayProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.playerNumber, { color: accentColor }]}>{`${playerNumber}번`}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    alignSelf: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: 'rgba(24,28,42,0.72)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  label: {
    color: colors.mutedText,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0,
    textAlign: 'center',
  },
  playerNumber: {
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: 0,
    lineHeight: 38,
    textAlign: 'center',
  },
});
