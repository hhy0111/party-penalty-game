import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/theme/theme';

type PenaltyScoreboardProps = {
  counts: Record<number, number>;
};

export function PenaltyScoreboard({ counts }: PenaltyScoreboardProps) {
  const sortedCounts = Object.entries(counts).sort(([firstPlayer], [secondPlayer]) => Number(firstPlayer) - Number(secondPlayer));

  return (
    <View style={styles.container}>
      {sortedCounts.map(([playerNumber, count]) => (
        <View key={playerNumber} style={styles.row}>
          <Text style={styles.rowText}>{`${playerNumber}번: ${count}회`}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  row: {
    minHeight: 44,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  rowText: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0,
  },
});
