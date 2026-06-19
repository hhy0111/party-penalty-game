import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { AdBannerMock } from '@/components/AdBannerMock';
import { Screen } from '@/components/Screen';
import { type PenaltyLabel, useGameStore } from '@/store/gameStore';
import { colors, radius, spacing } from '@/theme/theme';
import { AGE_NOTICE_LINES } from './AgeNoticeScreen';

const PENALTY_LABEL_OPTIONS = [
  { label: '벌칙', value: '벌칙' as PenaltyLabel },
  { label: '음료 벌칙', value: '음료 벌칙' as PenaltyLabel },
  { label: '미션 벌칙', value: '미션 벌칙' as PenaltyLabel },
] as const;

const USAGE_GUIDE_LINES = [
  '참가자 이름 없이 번호로만 진행합니다.',
  '게임 중 메뉴에서 참가자 수를 다시 선택할 수 있습니다.',
  '벌칙은 음료나 미션으로 바꿔 즐길 수 있습니다.',
] as const;

export function SettingsScreen() {
  const { state, dispatch } = useGameStore();

  return (
    <Screen backgroundVariant="settings">
      <View style={styles.content}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Text style={styles.title}>설정</Text>

          <View style={styles.section}>
            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>효과음</Text>
              <Switch
                accessibilityLabel="효과음"
                accessibilityHint="효과음 사용 여부를 바꿉니다."
                value={state.soundEnabled}
                onValueChange={(enabled) => dispatch({ type: 'setSoundEnabled', enabled })}
                trackColor={{ false: colors.surfaceStrong, true: colors.mint }}
                thumbColor={colors.text}
              />
            </View>
            <View style={styles.settingRow}>
              <Text style={styles.settingLabel}>진동</Text>
              <Switch
                accessibilityLabel="진동"
                accessibilityHint="진동 사용 여부를 바꿉니다."
                value={state.vibrationEnabled}
                onValueChange={(enabled) => dispatch({ type: 'setVibrationEnabled', enabled })}
                trackColor={{ false: colors.surfaceStrong, true: colors.mint }}
                thumbColor={colors.text}
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>광고 제거 구매 영역</Text>
            <Text style={styles.helperText}>구매 기능은 이후 단계에서 연결됩니다.</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>벌칙 표현 설정</Text>
            <View style={styles.optionGroup}>
              {PENALTY_LABEL_OPTIONS.map((option) => {
                const selected = state.penaltyLabel === option.value;

                return (
                  <Pressable
                    key={option.value}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => dispatch({ type: 'setPenaltyLabel', label: option.value })}
                    style={[styles.option, selected ? styles.selectedOption : null]}
                  >
                    <Text style={[styles.optionText, selected ? styles.selectedOptionText : null]}>{option.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>안전 안내</Text>
            {AGE_NOTICE_LINES.map((line) => (
              <Text key={line} style={styles.helperText}>
                {line}
              </Text>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>이용 안내</Text>
            {USAGE_GUIDE_LINES.map((line) => (
              <Text key={line} style={styles.helperText}>
                {line}
              </Text>
            ))}
          </View>
        </ScrollView>

        <AdBannerMock />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    gap: spacing.md,
  },
  scrollContent: {
    gap: spacing.md,
    paddingBottom: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
  },
  section: {
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    padding: spacing.md,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '900',
    letterSpacing: 0,
  },
  settingRow: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  settingLabel: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0,
  },
  optionGroup: {
    gap: spacing.sm,
  },
  option: {
    minHeight: 48,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceStrong,
    paddingHorizontal: spacing.md,
  },
  selectedOption: {
    borderColor: colors.mint,
    backgroundColor: colors.mint,
  },
  optionText: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0,
    textAlign: 'center',
  },
  selectedOptionText: {
    color: colors.background,
  },
  helperText: {
    color: colors.mutedText,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0,
    lineHeight: 22,
  },
});
