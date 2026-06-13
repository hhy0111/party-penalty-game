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
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  label: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 0,
    textAlign: 'center',
  },
  playerNumber: {
    fontSize: 96,
    fontWeight: '900',
    letterSpacing: 0,
    lineHeight: 108,
    textAlign: 'center',
  },
});
