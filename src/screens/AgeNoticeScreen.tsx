import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { PrimaryActionButton } from '@/components/PrimaryActionButton';
import { Screen } from '@/components/Screen';
import { colors, spacing } from '@/theme/theme';

export const AGE_NOTICE_LINES = [
  '이 앱은 벌칙 대상을 정하는 파티 게임입니다.',
  '과음은 피하고, 음료나 미션으로 대체해서 즐겨주세요.',
  '미성년자는 이용할 수 없습니다.',
] as const;

export function AgeNoticeScreen() {
  return (
    <Screen>
      <View style={styles.content}>
        <View style={styles.copy}>
          <Text style={styles.title}>이용 안내</Text>
          {AGE_NOTICE_LINES.map((line) => (
            <Text key={line} style={styles.line}>
              {line}
            </Text>
          ))}
        </View>

        <PrimaryActionButton title="계속하기" onPress={() => router.push('/player-count')} style={styles.button} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'space-between',
    gap: spacing.xl,
  },
  copy: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  line: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 0,
    lineHeight: 30,
    textAlign: 'center',
  },
  button: {
    minHeight: 72,
  },
});
