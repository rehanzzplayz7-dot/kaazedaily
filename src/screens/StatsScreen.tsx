// ===== Stats Screen =====
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, fontSize, fontWeight } from '../utils/theme';
import { GlassCard, StatCard, EmptyState } from '../components';
import { getAllEntries, getSettings } from '../storage';
import { DailyEntry, Mood } from '../types';
import { formatCurrency, formatMinutes, calculateStreak, getMoodEmoji, formatShortDate } from '../utils/helpers';

const StatsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [entries, setEntries] = useState<DailyEntry[]>([]);
  const [currencySymbol, setCurrencySymbol] = useState('₹');

  const loadData = useCallback(async () => {
    const all = await getAllEntries();
    const settings = await getSettings();
    setEntries(all.sort((a, b) => b.date.localeCompare(a.date)));
    setCurrencySymbol(settings.currencySymbol);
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
        <EmptyState icon="📊" title="No Stats Yet" message="Start tracking your days to see statistics here." />
      </View>
    );
  }

  // Calculate all stats
  const totalEarnings = entries.reduce((sum, e) => sum + e.earnings, 0);
  const totalExpenses = entries.reduce((sum, e) => sum + e.expenses, 0);
  const totalProfit = totalEarnings - totalExpenses;
  const bestEarningDay = entries.reduce((best, e) => e.earnings > best.earnings ? e : best, entries[0]);
  const avgDailyEarning = totalEarnings / entries.length;
  const avgSleep = entries.filter(e => e.totalSleepDuration > 0).reduce((sum, e) => sum + e.totalSleepDuration, 0) / (entries.filter(e => e.totalSleepDuration > 0).length || 1);
  
  // Most common mood
  const moodCounts: Record<string, number> = {};
  entries.forEach(e => { moodCounts[e.mood] = (moodCounts[e.mood] || 0) + 1; });
  const mostCommonMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] as Mood || 'Normal';
  
  // Streaks
  const dates = entries.map(e => e.date);
  const streak = calculateStreak(dates);
  
  // Most productive day
  const mostProductiveDay = entries.reduce((best, e) => e.productivityRating > best.productivityRating ? e : best, entries[0]);
  const avgProductivity = entries.reduce((sum, e) => sum + e.productivityRating, 0) / entries.length;
  
  // Activity totals
  const totalGaming = entries.reduce((sum, e) => sum + e.gamingTime, 0);
  const totalExercise = entries.reduce((sum, e) => sum + e.exerciseTime, 0);
  const totalScreenTime = entries.reduce((sum, e) => sum + e.screenTime, 0);
  
  // Goals completed
  const goalsCompleted = entries.filter(e => e.dailyGoalCompleted).length;

  // Weekly summary (last 7 days)
  const weekEntries = entries.slice(0, 7);
  const weekEarnings = weekEntries.reduce((sum, e) => sum + e.earnings, 0);
  const weekAvgSleep = weekEntries.filter(e => e.totalSleepDuration > 0).reduce((sum, e) => sum + e.totalSleepDuration, 0) / (weekEntries.filter(e => e.totalSleepDuration > 0).length || 1);

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0a0a1a', '#0d1127', '#0a0a1a']} style={StyleSheet.absoluteFill} />
      
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>📊 Statistics</Text>

        {/* Earnings Stats */}
        <Text style={styles.sectionTitle}>💰 Earnings</Text>
        <GlassCard glow style={styles.mainCard}>
          <Text style={styles.bigLabel}>Total Earned</Text>
          <Text style={styles.bigValue}>{formatCurrency(totalEarnings, currencySymbol)}</Text>
        </GlassCard>
        
        <View style={styles.statsRow}>
          <StatCard icon="💸" label="Total Expenses" value={formatCurrency(totalExpenses, currencySymbol)} glowColor={colors.error} compact />
          <StatCard icon="📈" label="Total Profit" value={formatCurrency(totalProfit, currencySymbol)} glowColor={colors.success} compact />
        </View>
        <View style={styles.statsRow}>
          <StatCard icon="🏆" label="Best Day" value={formatCurrency(bestEarningDay.earnings, currencySymbol)} subValue={formatShortDate(bestEarningDay.date)} glowColor={colors.warning} compact />
          <StatCard icon="📊" label="Avg/Day" value={formatCurrency(Math.round(avgDailyEarning), currencySymbol)} glowColor={colors.accent} compact />
        </View>

        {/* Sleep Stats */}
        <Text style={styles.sectionTitle}>😴 Sleep</Text>
        <View style={styles.statsRow}>
          <StatCard icon="😴" label="Avg Sleep" value={`${avgSleep.toFixed(1)}h`} glowColor={colors.accent} />
          <StatCard icon="🌙" label="Tracked Days" value={entries.filter(e => e.totalSleepDuration > 0).length} glowColor={colors.secondary} />
        </View>

        {/* Productivity Stats */}
        <Text style={styles.sectionTitle}>⚡ Productivity</Text>
        <View style={styles.statsRow}>
          <StatCard icon="⚡" label="Avg Rating" value={`${avgProductivity.toFixed(1)}/10`} glowColor={colors.warning} />
          <StatCard icon="🏆" label="Most Productive" value={`${mostProductiveDay.productivityRating}/10`} subValue={formatShortDate(mostProductiveDay.date)} glowColor={colors.success} compact />
        </View>
        <View style={styles.statsRow}>
          <StatCard icon="🎯" label="Goals Done" value={`${goalsCompleted}/${entries.length}`} glowColor={colors.primary} />
          <StatCard icon={getMoodEmoji(mostCommonMood)} label="Common Mood" value={mostCommonMood} glowColor={colors.secondary} compact />
        </View>

        {/* Streak Stats */}
        <Text style={styles.sectionTitle}>🔥 Streaks & Tracking</Text>
        <View style={styles.statsRow}>
          <StatCard icon="🔥" label="Current Streak" value={`${streak.current} days`} glowColor="#ff9632" compact />
          <StatCard icon="🏅" label="Longest Streak" value={`${streak.longest} days`} glowColor={colors.warning} compact />
        </View>
        <View style={styles.statsRow}>
          <StatCard icon="📝" label="Days Tracked" value={entries.length} glowColor={colors.primary} />
        </View>

        {/* Activity Stats */}
        <Text style={styles.sectionTitle}>🏃 Activities</Text>
        <View style={styles.statsRow}>
          <StatCard icon="🎮" label="Total Gaming" value={formatMinutes(totalGaming)} glowColor={colors.secondary} compact />
          <StatCard icon="🏃" label="Total Exercise" value={formatMinutes(totalExercise)} glowColor={colors.success} compact />
        </View>
        <View style={styles.statsRow}>
          <StatCard icon="📱" label="Total Screen" value={formatMinutes(totalScreenTime)} glowColor={colors.warning} compact />
        </View>

        {/* Weekly Summary */}
        <GlassCard style={styles.summaryCard}>
          <Text style={styles.sectionTitle}>📅 Weekly Snapshot</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Earnings:</Text>
            <Text style={styles.summaryValue}>{formatCurrency(weekEarnings, currencySymbol)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Avg Sleep:</Text>
            <Text style={styles.summaryValue}>{weekAvgSleep.toFixed(1)}h</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Entries:</Text>
            <Text style={styles.summaryValue}>{weekEntries.length} days</Text>
          </View>
        </GlassCard>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollView: { flex: 1 },
  scrollContent: { padding: spacing.lg, paddingTop: spacing.xxl },
  title: {
    color: colors.textPrimary,
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    marginBottom: spacing.md,
    marginTop: spacing.lg,
  },
  mainCard: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  bigLabel: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
  bigValue: {
    color: colors.success,
    fontSize: fontSize.display,
    fontWeight: fontWeight.extrabold,
    marginTop: spacing.xs,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  summaryCard: {
    marginTop: spacing.lg,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  summaryLabel: {
    color: colors.textSecondary,
    fontSize: fontSize.md,
  },
  summaryValue: {
    color: colors.textPrimary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
});

export default StatsScreen;
