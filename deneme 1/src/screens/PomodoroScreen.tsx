import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { GlassBackground } from '../components/GlassBackground';
import { GlassCard } from '../components/GlassCard';
import { SegmentedMeter } from '../components/SegmentedMeter';
import {
  POMODORO_DURATION_SECONDS,
  usePomodoro,
} from '../hooks/usePomodoro';
import {
  formatStudyDuration,
  recordStudySession,
} from '../services/studyService';
import { glassTheme } from '../theme/glass';

const POMODORO_MINUTES = Math.round(POMODORO_DURATION_SECONDS / 60);

export function PomodoroScreen() {
  const {
    elapsedSeconds,
    isRunning,
    isCompleted,
    progress,
    formattedTime,
    start,
    pause,
    reset,
  } = usePomodoro();

  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const autoSavedRef = useRef(false);

  useEffect(() => {
    if (isCompleted && !autoSavedRef.current) {
      autoSavedRef.current = true;
      setSaving(true);
      recordStudySession(POMODORO_MINUTES)
        .then(({ error }) => {
          setSaveFeedback(
            error
              ? `Kayıt hatası: ${error}`
              : `${POMODORO_MINUTES} dk odak seansı kaydedildi!`
          );
        })
        .finally(() => setSaving(false));
    } else if (!isCompleted) {
      autoSavedRef.current = false;
    }
  }, [isCompleted]);

  const handleStartOrResume = () => {
    setSaveFeedback(null);
    start();
  };

  const handlePause = () => {
    setSaveFeedback(null);
    pause();
  };

  const handleStopAndSave = async () => {
    if (saving) return;

    const elapsedMinutes = Math.floor(elapsedSeconds / 60);
    if (elapsedMinutes < 1) {
      reset();
      setSaveFeedback('1 dakikanın altındaki çalışmalar kaydedilmedi.');
      return;
    }

    setSaving(true);
    setSaveFeedback(null);
    const { error } = await recordStudySession(elapsedMinutes);
    setSaving(false);

    if (error) {
      setSaveFeedback(`Kayıt hatası: ${error}`);
      return;
    }

    reset();
    setSaveFeedback(`${formatStudyDuration(elapsedMinutes)} çalışma kaydedildi!`);
  };

  const isPausedWithProgress =
    !isRunning && elapsedSeconds > 0 && !isCompleted;

  const statusLabel = isCompleted
    ? 'TAMAMLANDI'
    : isRunning
      ? 'ODAKLANILIYOR'
      : isPausedWithProgress
        ? 'DURAKLATILDI'
        : 'HAZIR';

  return (
    <GlassBackground>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>POMODORO</Text>
            <Text style={styles.subtitle}>25:00 DERİN ODAK SEANSI</Text>
          </View>

          <View style={styles.centerSection}>
            <GlassCard
              style={styles.timerCard}
              contentStyle={styles.timerCardContent}
              variant="strong"
            >
              <View style={styles.statusPill}>
                <View
                  style={[
                    styles.statusDot,
                    (isRunning || isCompleted) && styles.statusDotActive,
                  ]}
                />
                <Text style={styles.statusText}>{statusLabel}</Text>
              </View>

              <Text style={styles.timerText}>{formattedTime}</Text>

              <View style={styles.meterWrap}>
                <SegmentedMeter progress={progress} darkSurface />
              </View>

              <Text style={styles.helperText}>
                {isCompleted
                  ? 'HARİKA İŞ! KISA BİR MOLA VEREBİLİRSİN.'
                  : 'DİKKAT DAĞITICILARI KAPAT VE TEK GÖREVE ODAKLAN.'}
              </Text>
            </GlassCard>

            {isPausedWithProgress ? (
              <View style={styles.controls}>
                <Pressable
                  onPress={handleStartOrResume}
                  disabled={saving}
                  style={({ pressed }) => [
                    styles.halfButtonWrapper,
                    pressed && !saving && styles.pressed,
                    saving && styles.disabled,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Devam et"
                >
                  <GlassCard
                    style={styles.actionButtonCard}
                    contentStyle={styles.actionButtonContent}
                    variant="strong"
                  >
                    <Ionicons
                      name="play"
                      size={18}
                      color={glassTheme.colors.oledText}
                    />
                    <Text style={styles.primaryButtonText}>DEVAM ET</Text>
                  </GlassCard>
                </Pressable>

                <Pressable
                  onPress={handleStopAndSave}
                  disabled={saving}
                  style={({ pressed }) => [
                    styles.halfButtonWrapper,
                    pressed && !saving && styles.pressed,
                    saving && styles.disabled,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Durdur ve kaydet"
                >
                  <GlassCard
                    style={styles.actionButtonCard}
                    contentStyle={styles.actionButtonContent}
                    variant="default"
                  >
                    <Ionicons
                      name="stop"
                      size={18}
                      color={glassTheme.colors.textPrimary}
                    />
                    <Text style={styles.secondaryButtonText}>
                      {saving ? 'KAYDEDİLİYOR...' : 'DURDUR'}
                    </Text>
                  </GlassCard>
                </Pressable>
              </View>
            ) : (
              <Pressable
                onPress={isRunning ? handlePause : handleStartOrResume}
                disabled={saving}
                style={({ pressed }) => [
                  pressed && !saving && styles.pressed,
                  saving && styles.disabled,
                ]}
                accessibilityRole="button"
                accessibilityLabel={
                  isRunning ? 'Duraklat' : 'Odaklanmaya başla'
                }
              >
                <GlassCard
                  style={styles.actionButtonCard}
                  contentStyle={styles.actionButtonContent}
                  variant="strong"
                >
                  <Ionicons
                    name={isRunning ? 'pause' : 'play'}
                    size={20}
                    color={glassTheme.colors.oledText}
                  />
                  <Text style={styles.primaryButtonText}>
                    {isRunning ? 'DURAKLAT' : 'ODAKLANMAYA BAŞLA'}
                  </Text>
                </GlassCard>
              </Pressable>
            )}

            {saveFeedback && (
              <Text style={styles.feedbackText}>{saveFeedback}</Text>
            )}
          </View>
        </View>
      </SafeAreaView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: glassTheme.spacing.lg,
    paddingTop: glassTheme.spacing.sm,
    paddingBottom: 110,
  },
  header: {
    marginBottom: glassTheme.spacing.md,
  },
  title: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 1,
    color: glassTheme.colors.textPrimary,
  },
  subtitle: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 12,
    letterSpacing: 0.6,
    color: glassTheme.colors.textSecondary,
    marginTop: 2,
  },
  centerSection: {
    flex: 1,
    justifyContent: 'center',
    gap: glassTheme.spacing.md,
  },
  timerCard: {
    borderRadius: glassTheme.radii.lg,
  },
  timerCardContent: {
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 22,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: glassTheme.radii.sm,
    borderWidth: 1,
    borderColor: glassTheme.colors.oledTextMuted,
    marginBottom: 18,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 2,
    backgroundColor: glassTheme.colors.oledTextMuted,
  },
  statusDotActive: {
    backgroundColor: glassTheme.colors.oledText,
  },
  statusText: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: glassTheme.colors.oledText,
  },
  timerText: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 64,
    fontWeight: '700',
    letterSpacing: 3,
    color: glassTheme.colors.oledText,
    fontVariant: ['tabular-nums'],
  },
  meterWrap: {
    width: '100%',
    marginTop: 22,
    marginBottom: 16,
  },
  helperText: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 11,
    lineHeight: 17,
    textAlign: 'center',
    letterSpacing: 0.4,
    color: glassTheme.colors.oledTextMuted,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  halfButtonWrapper: {
    flex: 1,
  },
  actionButtonCard: {
    borderRadius: glassTheme.radii.md,
  },
  actionButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  primaryButtonText: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: glassTheme.colors.oledText,
  },
  secondaryButtonText: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: glassTheme.colors.textPrimary,
  },
  feedbackText: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
    color: glassTheme.colors.textPrimary,
  },
  disabled: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
});
