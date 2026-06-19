import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/theme/theme';

type PenaltyScoreboardProps = {
  counts: Record<number, number>;
};

export function PenaltyScoreboard({ counts }: PenaltyScoreboardProps) {
  const sortedCounts = Object.entries(counts).sort(([firstPlayer], [secondPlayer]) => Number(firstPlayer) - Number(secondPlayer));

  return (
    <View style={styles.container}>
      <Text style={styles.title}>누적 벌칙</Text>
      <View style={styles.grid}>
        {sortedCounts.map(([playerNumber, count]) => (
          <View key={playerNumber} style={styles.row}>
            <Text style={styles.rowText}>{`${playerNumber}번: ${count}회`}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,220,94,0.24)',
    backgroundColor: 'rgba(24,28,42,0.62)',
    padding: spacing.sm,
  },
  title: {
    color: colors.yellow,
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  row: {
    minHeight: 42,
    minWidth: 116,
    flexGrow: 1,
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.2)',
    borderRadius: radius.md,
    backgroundColor: 'rgba(16,19,31,0.66)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  rowText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
});
