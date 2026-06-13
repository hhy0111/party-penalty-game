import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '@/theme/theme';

type GameMenuProps = {
  visible: boolean;
  onClose: () => void;
  onReselectPlayers: () => void;
  onReselectGame: () => void;
  onShowIntro: () => void;
  onRestartGame: () => void;
  onGoMain: () => void;
};

type ConfirmDialogProps = {
  visible: boolean;
  title: string;
  message: string;
  confirmTitle: string;
  onCancel: () => void;
  onConfirm: () => void;
};

function MenuButton({ title, onPress, tone = 'default' }: { title: string; onPress: () => void; tone?: 'default' | 'danger' }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.menuItem, pressed ? styles.pressed : null]}>
      <Text style={[styles.menuItemText, tone === 'danger' ? styles.dangerText : null]}>{title}</Text>
    </Pressable>
  );
}

function ConfirmDialog({ visible, title, message, confirmTitle, onCancel, onConfirm }: ConfirmDialogProps) {
  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={styles.dialog}>
          <Text style={styles.dialogTitle}>{title}</Text>
          <Text style={styles.dialogMessage}>{message}</Text>
          <View style={styles.dialogActions}>
            <Pressable accessibilityRole="button" onPress={onCancel} style={({ pressed }) => [styles.secondaryAction, pressed ? styles.pressed : null]}>
              <Text style={styles.secondaryActionText}>아니요</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={onConfirm} style={({ pressed }) => [styles.confirmAction, pressed ? styles.pressed : null]}>
              <Text style={styles.confirmActionText}>{confirmTitle}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function GameMenu({
  visible,
  onClose,
  onReselectPlayers,
  onReselectGame,
  onShowIntro,
  onRestartGame,
  onGoMain,
}: GameMenuProps) {
  const [confirmingPlayers, setConfirmingPlayers] = useState(false);
  const [confirmingGame, setConfirmingGame] = useState(false);

  useEffect(() => {
    if (!visible) {
      setConfirmingPlayers(false);
      setConfirmingGame(false);
    }
  }, [visible]);

  const closeMenu = () => {
    setConfirmingPlayers(false);
    setConfirmingGame(false);
    onClose();
  };

  const runMenuAction = (action: () => void) => {
    closeMenu();
    action();
  };

  return (
    <>
      <Modal transparent animationType="fade" visible={visible} onRequestClose={closeMenu}>
        <View style={styles.overlay}>
          <View style={styles.menuSurface}>
            <Text style={styles.menuTitle}>게임 메뉴</Text>
            <View style={styles.menuList}>
              <MenuButton title="참가자 수 다시 선택" onPress={() => setConfirmingPlayers(true)} />
              <MenuButton title="게임 다시 선택" onPress={() => setConfirmingGame(true)} />
              <MenuButton title="현재 게임 설명 다시 보기" onPress={() => runMenuAction(onShowIntro)} />
              <MenuButton title="이번 게임 다시 시작" onPress={() => runMenuAction(onRestartGame)} tone="danger" />
              <MenuButton title="메인으로 이동" onPress={() => runMenuAction(onGoMain)} />
              <MenuButton title="닫기" onPress={closeMenu} />
            </View>
          </View>
        </View>
      </Modal>

      <ConfirmDialog
        visible={visible && confirmingPlayers}
        title="참가자 수를 다시 선택할까요?"
        message="현재 진행 중인 게임은 종료됩니다."
        confirmTitle="다시 선택"
        onCancel={() => setConfirmingPlayers(false)}
        onConfirm={() => runMenuAction(onReselectPlayers)}
      />
      <ConfirmDialog
        visible={visible && confirmingGame}
        title="게임을 다시 선택할까요?"
        message="참가자 수는 그대로 유지됩니다."
        confirmTitle="게임 선택"
        onCancel={() => setConfirmingGame(false)}
        onConfirm={() => runMenuAction(onReselectGame)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.68)',
    padding: spacing.md,
  },
  menuSurface: {
    width: '100%',
    maxWidth: 420,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    padding: spacing.md,
    gap: spacing.md,
  },
  menuTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 0,
  },
  menuList: {
    gap: spacing.sm,
  },
  menuItem: {
    minHeight: 54,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceStrong,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  menuItemText: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0,
  },
  dangerText: {
    color: colors.danger,
  },
  dialog: {
    width: '100%',
    maxWidth: 360,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    gap: spacing.md,
  },
  dialogTitle: {
    color: colors.text,
    fontSize: 21,
    fontWeight: '900',
    letterSpacing: 0,
  },
  dialogMessage: {
    color: colors.mutedText,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0,
    lineHeight: 22,
  },
  dialogActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  secondaryAction: {
    flex: 1,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceStrong,
    paddingHorizontal: spacing.md,
  },
  confirmAction: {
    flex: 1,
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.coral,
    borderRadius: radius.sm,
    backgroundColor: colors.coral,
    paddingHorizontal: spacing.md,
  },
  secondaryActionText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0,
  },
  confirmActionText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0,
  },
  pressed: {
    opacity: 0.78,
  },
});
