import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { GlassBackground } from '../components/GlassBackground';
import { GlassCard } from '../components/GlassCard';
import { useAuth } from '../context/AuthContext';
import {
  fetchMyStudyStats,
  fetchWeeklyTop10,
  formatStudyDuration,
} from '../services/studyService';
import { glassTheme } from '../theme/glass';
import { LeaderboardEntry, RankTier, StudyStats } from '../types';

const TIER_COLORS_OLED: Record<RankTier, string> = {
  Çaylak: '#8FA07F',
  Odakçı: '#B8CCA3',
  Bilgin: '#D4E4C1',
  Usta: '#E5F0D6',
  Efsane: '#FDE68A',
};

export function LeaderboardScreen() {
  const { user, profile, signOut } = useAuth();
  const [stats, setStats] = useState<StudyStats | null>(null);
  const [top10, setTop10] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setErrorMessage(null);

    const [statsRes, topRes] = await Promise.all([
      fetchMyStudyStats(),
      fetchWeeklyTop10(),
    ]);

    if (statsRes.error || topRes.error) {
      setErrorMessage(statsRes.error ?? topRes.error ?? 'Veri yüklenemedi.');
    }

    if (statsRes.data) {
      setStats(statsRes.data);
    }
    setTop10(topRes.data);

    setLoading(false);
    setRefreshing(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData(false);
    }, [loadData])
  );

  const displayName =
    profile?.username ??
    (user?.user_metadata?.username as string | undefined) ??
    user?.email?.split('@')[0] ??
    'Kullanıcı';

  const tier = stats?.rank_tier ?? 'Çaylak';
  const tierColor = TIER_COLORS_OLED[tier];

  return (
    <GlassBackground>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadData(true)}
              tintColor={glassTheme.colors.textPrimary}
            />
          }
        >
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.title}>SIRALAMA</Text>
              <Text style={styles.subtitle}>HAFTANIN TOP 10 & RÜTBEN</Text>
            </View>
            <Pressable
              onPress={signOut}
              style={({ pressed }) => [pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel="Çıkış yap"
            >
              <GlassCard
                style={styles.logoutCard}
                contentStyle={styles.logoutContent}
                variant="default"
              >
                <Ionicons
                  name="log-out-outline"
                  size={16}
                  color={glassTheme.colors.textPrimary}
                />
                <Text style={styles.logoutText}>ÇIKIŞ</Text>
              </GlassCard>
            </Pressable>
          </View>

          <GlassCard
            style={styles.profileCard}
            contentStyle={styles.profileContent}
            variant="strong"
          >
            <View style={styles.profileTop}>
              <View style={styles.userInfo}>
                <Text style={styles.username}>{displayName.toUpperCase()}</Text>
                <View style={styles.tierRow}>
                  <View
                    style={[styles.tierDot, { backgroundColor: tierColor }]}
                  />
                  <Text style={[styles.tierText, { color: tierColor }]}>
                    {tier.toUpperCase()} RÜTBESİ
                  </Text>
                </View>
              </View>

              <View style={styles.rankBadge}>
                <Text style={styles.rankBadgeLabel}>SIRA</Text>
                <Text style={styles.rankBadgeValue}>
                  {stats?.weekly_rank ? `#${stats.weekly_rank}` : '--'}
                </Text>
              </View>
            </View>

            <View style={styles.statsGrid}>
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>BUGÜN</Text>
                <Text style={styles.statValue}>
                  {formatStudyDuration(stats?.daily_minutes ?? 0)}
                </Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>BU HAFTA</Text>
                <Text style={styles.statValue}>
                  {formatStudyDuration(stats?.weekly_minutes ?? 0)}
                </Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBox}>
                <Text style={styles.statLabel}>TOPLAM</Text>
                <Text style={styles.statValue}>
                  {formatStudyDuration(stats?.total_minutes ?? 0)}
                </Text>
              </View>
            </View>
          </GlassCard>

          <View style={styles.sectionHeader}>
            <Ionicons
              name="trophy-outline"
              size={18}
              color={glassTheme.colors.textPrimary}
            />
            <Text style={styles.sectionTitle}>HAFTANIN TOP 10 LİSTESİ</Text>
          </View>

          {errorMessage && (
            <GlassCard
              style={styles.errorCard}
              contentStyle={styles.errorContent}
              variant="subtle"
            >
              <Text style={styles.errorText}>{errorMessage}</Text>
            </GlassCard>
          )}

          {loading ? (
            <View style={styles.loaderBox}>
              <ActivityIndicator
                size="large"
                color={glassTheme.colors.textPrimary}
              />
            </View>
          ) : top10.length === 0 ? (
            <GlassCard
              style={styles.emptyCard}
              contentStyle={styles.emptyContent}
              variant="default"
            >
              <Ionicons
                name="hourglass-outline"
                size={28}
                color={glassTheme.colors.textSecondary}
              />
              <Text style={styles.emptyTitle}>BU HAFTA HENÜZ KAYIT YOK</Text>
              <Text style={styles.emptySubtitle}>
                İlk Pomodoro seansını tamamla ve liderlik tablosunda yerini al!
              </Text>
            </GlassCard>
          ) : (
            <View style={styles.list}>
              {top10.map((entry) => {
                const isMe = entry.user_id === user?.id;

                return (
                  <GlassCard
                    key={entry.user_id}
                    style={styles.rowCard}
                    contentStyle={styles.rowContent}
                    variant={isMe ? 'strong' : 'default'}
                  >
                    <View style={styles.rowLeft}>
                      <View
                        style={[
                          styles.rankCircle,
                          isMe && styles.rankCircleMe,
                        ]}
                      >
                        <Text
                          style={[
                            styles.rankNumber,
                            isMe && styles.rankNumberMe,
                          ]}
                        >
                          {String(entry.rank).padStart(2, '0')}
                        </Text>
                      </View>
                      <View>
                        <Text
                          style={[
                            styles.rowUsername,
                            isMe && styles.rowTextOled,
                          ]}
                        >
                          {entry.username}
                          {isMe ? ' (SEN)' : ''}
                        </Text>
                        <Text
                          style={[
                            styles.rowTier,
                            isMe && styles.rowTierOled,
                          ]}
                        >
                          {entry.rank_tier.toUpperCase()}
                        </Text>
                      </View>
                    </View>

                    <Text
                      style={[
                        styles.rowDuration,
                        isMe && styles.rowTextOled,
                      ]}
                    >
                      {formatStudyDuration(entry.weekly_minutes)}
                    </Text>
                  </GlassCard>
                );
              })}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </GlassBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: glassTheme.spacing.lg,
    paddingTop: glassTheme.spacing.sm,
    paddingBottom: 116,
    gap: glassTheme.spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  logoutCard: {
    borderRadius: glassTheme.radii.sm,
  },
  logoutContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  logoutText: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 12,
    fontWeight: '700',
    color: glassTheme.colors.textPrimary,
  },
  profileCard: {
    borderRadius: glassTheme.radii.lg,
  },
  profileContent: {
    padding: glassTheme.spacing.lg,
    gap: glassTheme.spacing.md,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  userInfo: {
    gap: 4,
    flex: 1,
  },
  username: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: glassTheme.colors.oledText,
  },
  tierRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tierDot: {
    width: 8,
    height: 8,
    borderRadius: 2,
  },
  tierText: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  rankBadge: {
    alignItems: 'center',
    backgroundColor: glassTheme.colors.oledText,
    borderRadius: glassTheme.radii.sm,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  rankBadgeLabel: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 10,
    fontWeight: '700',
    color: glassTheme.colors.oledSurface,
  },
  rankBadgeValue: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 18,
    fontWeight: '700',
    color: glassTheme.colors.oledSurface,
    fontVariant: ['tabular-nums'],
  },
  statsGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: glassTheme.radii.sm,
    borderWidth: 1,
    borderColor: glassTheme.colors.oledBorder,
    paddingVertical: 12,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: glassTheme.colors.oledBorder,
  },
  statLabel: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
    color: glassTheme.colors.oledTextMuted,
  },
  statValue: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 14,
    fontWeight: '700',
    color: glassTheme.colors.oledText,
    fontVariant: ['tabular-nums'],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  sectionTitle: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: glassTheme.colors.textPrimary,
  },
  errorCard: {
    borderColor: glassTheme.colors.dangerBorder,
  },
  errorContent: {
    padding: 12,
  },
  errorText: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 12,
    color: glassTheme.colors.danger,
  },
  loaderBox: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyCard: {
    borderRadius: glassTheme.radii.md,
  },
  emptyContent: {
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 20,
    gap: 8,
  },
  emptyTitle: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 14,
    fontWeight: '700',
    color: glassTheme.colors.textPrimary,
  },
  emptySubtitle: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    color: glassTheme.colors.textSecondary,
  },
  list: {
    gap: 10,
  },
  rowCard: {
    borderRadius: glassTheme.radii.md,
  },
  rowContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rankCircle: {
    width: 34,
    height: 34,
    borderRadius: glassTheme.radii.sm,
    borderWidth: 1.5,
    borderColor: glassTheme.colors.glassBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankCircleMe: {
    borderColor: glassTheme.colors.oledText,
    backgroundColor: glassTheme.colors.oledText,
  },
  rankNumber: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 13,
    fontWeight: '700',
    color: glassTheme.colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  rankNumberMe: {
    color: glassTheme.colors.oledSurface,
  },
  rowUsername: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 14,
    fontWeight: '700',
    color: glassTheme.colors.textPrimary,
  },
  rowTier: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
    color: glassTheme.colors.textSecondary,
  },
  rowTierOled: {
    color: glassTheme.colors.oledTextMuted,
  },
  rowTextOled: {
    color: glassTheme.colors.oledText,
  },
  rowDuration: {
    fontFamily: glassTheme.fonts.mono,
    fontSize: 13,
    fontWeight: '700',
    color: glassTheme.colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  pressed: {
    opacity: 0.78,
  },
});
