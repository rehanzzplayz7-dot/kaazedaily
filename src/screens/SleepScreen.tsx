// ===== Sleep Tracker Screen =====
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../utils/theme';
import { GlassCard, StatCard, EmptyState } from '../components';
import { getAllEntries } from '../storage';
import { DailyEntry } from '../types';
import { formatShortDate } from '../utils/helpers';

const SleepScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [entries, setEntries] = useState<DailyEntry[]>([]);

  const loadData = useCallback(async () => {
    const all = await getAllEntries();
    setEntries(all.filter(e => e.totalSleepDuration > 0).sort((a, b) => b.date.localeCompare(a.date)));
  }, []);

  useEffect(() => {
    loadData();
    const unsub = navigation.addListener('focus', loadData);
    return unsub;
  }, [navigation, loadData]);

  if (entries.length === 0) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={['#0a0a1a', '#0d1127', '#0a0a1a']} style={StyleSheet.absoluteFill} />
        <EmptyState
          icon="😴"
          title="No Sleep Data"
          message="Track your sleep in daily entries to see analysis here."
        />
      </View>
    );
  }

  const avgSleep = entries.reduce((sum, e) => sum + e.totalSleepDuration, 0) / entries.length;
  const bestSleep = entries.reduce((best, e) => e.totalSleepDuration > best.hours ? { date: e.date, hours: e.totalSleepDuration } : best, { date: '', hours: 0 });
  const worstSleep = entries.reduce((worst, e) => e.totalSleepDuration < worst.hours ? { date: e.date, hours: e.totalSleepDuration } : worst, { date: '', hours: 999 });
  const lowSleepDays = entries.filter(e => e.totalSleepDuration < 6).length;
  const goodSleepDays = entries.filter(e => e.totalSleepDuration >= 7 && e.totalSleepDuration <= 9).length;
  const highSleepDays = entries.filter(e => e.totalSleepDuration > 10).length;

  // Weekly data (last 7 entries)
  const weekData = entries.slice(0, 7).reverse();

  const getSleepColor = (hours: number): string => {
    if (hours < 6) return colors.error;
    if (hours <= 9) return colors.success;
    return colors.warning;
  };

  const getSleepLabel = (hours: number): string => {
    if (hours < 6) return '⚠️ Low';
    if (hours <= 9) return '✅ Good';
    return '⚠️ High';
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#0a0a1a', '#0d1127', '#0a0a1a']}
        style={StyleSheet.absoluteFill}
      />
      
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>😴 Sleep Tracker</Text>

        {/* Average Sleep */}
        <GlassCard glow style={styles.avgCard}>
          <Text style={styles.avgLabel}>Average Sleep</Text>
          <Text style={[styles.avgValue, { color: getSleepColor(avgSleep) }]}>
            {avgSleep.toFixed(1)}h
          </Text>
          <Text style={styles.avgStatus}>{getSleepLabel(avgSleep)}</Text>
        </GlassCard>

        {/* Quick Stats */}
        <View style={styles.statsRow}>
          <StatCard
            icon="🏆"
            label="Best"
            value={`${bestSleep.hours.toFixed(1)}h`}
            subValue={formatShortDate(bestSleep.date)}
            glowColor={colors.success}
          />
          <StatCard
            icon="📉"
            label="Worst"
            value={`${worstSleep.hours.toFixed(1)}h`}
            subValue={formatShortDate(worstSleep.date)}
            glowColor={colors.error}
          />
        </View>

        <View style={styles.statsRow}>
          <StatCard icon="😴" label="Low Days" value={lowSleepDays} glowColor={colors.error} />
          <StatCard icon="✅" label="Good Days" value={goodSleepDays} glowColor={colors.success} />
          <StatCard icon="⚠️" label="High Days" value={highSleepDays} glowColor={colors.warning} />
        </View>

        {/* Weekly Sleep Chart (simple bar chart) */}
        <GlassCard style={styles.chartCard}>
          <Text style={styles.sectionTitle}>📊 Last 7 Days</Text>
          <View style={styles.chart}>
            {weekData.map((entry, index) => {
              const height = Math.min((entry.totalSleepDuration / 12) * 100, 100);
              return (
                <View key={entry.id || index} style={styles.chartBar}>
                  <Text style={styles.chartValue}>{entry.totalSleepDuration.toFixed(1)}</Text>
                  <View style={styles.barContainer}>
                    <LinearGradient
                      colors={[getSleepColor(entry.totalSleepDuration), `${getSleepColor(entry.totalSleepDuration)}50`]}
                      style={[styles.bar, { height: `${height}%` }]}
                    />
                  </View>
                  <Text style={styles.chartLabel}>{formatShortDate(entry.date)}</Text>
                </View>
              );
            })}
          </View>
        </GlassCard>

        {/* Sleep History */}
        <Text style={styles.sectionTitle}>📅 Sleep History</Text>
        {entries.slice(0, 14).map(entry => (
          <GlassCard key={entry.id} style={styles.historyCard}>
            <View style={styles.historyRow}>
              <View>
                <Text style={styles.historyDate}>{formatShortDate(entry.date)}</Text>
                <Text style={styles.historyTimes}>
                  🌙 {entry.sleepTime} → ☀️ {entry.wakeTime}
                </Text>
              </View>
              <View style={styles.historyRight}>
                <Text style={[styles.historyHours, { color: getSleepColor(entry.totalSleepDuration) }]}>
                  {entry.totalSleepDuration.toFixed(1)}h
                </Text>
                <Text style={styles.historyStatus}>{getSleepLabel(entry.totalSleepDuration)}</Text>
              </View>
            </View>
          </GlassCard>
        ))}

        {/* Sleep Tips */}
        <GlassCard style={styles.tipsCard}>
          <Text style={styles.sectionTitle}>💡 Sleep Guidelines</Text>
          <Text style={styles.tipText}>• Less than 6 hours = Low sleep ⚠️</Text>
          <Text style={styles.tipText}>• 7 to 9 hours = Good sleep ✅</Text>
          <Text style={styles.tipText}>• More than 10 hours = High sleep ⚠️</Text>
          <Text style={[styles.tipText, { marginTop: spacing.md }]}>
            Tip: Consistent sleep schedule improves quality more than total hours.
          </Text>
        </GlassCard>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: { flex: 1 },
  scrollContent: {
    padding: spacing.lg,
    paddingTop: spacing.xxl,
  },
  title: {
    color: colors.textPrimary,
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.lg,
  },
  avgCard: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  avgLabel: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
  avgValue: {
    fontSize: 48,
    fontWeight: fontWeight.extrabold,
    marginVertical: spacing.xs,
  },
  avgStatus: {
    color: colors.textSecondary,
    fontSize: fontSize.md,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  chartCard: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    marginBottom: spacing.md,
  },
  chart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 150,
    gap: spacing.xs,
  },
  chartBar: {
    flex: 1,
    alignItems: 'center',
  },
  chartValue: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
    marginBottom: 4,
  },
  barContainer: {
    flex: 1,
    width: '100%',
    justifyContent: 'flex-end',
    borderRadius: borderRadius.sm,
    overflow: 'hidden',
  },
  bar: {
    width: '100%',
    borderRadius: borderRadius.sm,
    minHeight: 4,
  },
  chartLabel: {
    color: colors.textTertiary,
    fontSize: 8,
    marginTop: 4,
    textAlign: 'center',
  },
  historyCard: {
    marginBottom: spacing.sm,
    padding: spacing.md,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyDate: {
    color: colors.textPrimary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
  },
  historyTimes: {
    color: colors.textTertiary,
    fontSize: fontSize.sm,
    marginTop: 4,
  },
  historyRight: {
    alignItems: 'flex-end',
  },
  historyHours: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
  },
  historyStatus: {
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  tipsCard: {
    marginTop: spacing.lg,
  },
  tipText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    lineHeight: 22,
  },
});

export default SleepScreen;
