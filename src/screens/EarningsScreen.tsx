// ===== Earnings Tracker Screen =====
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../utils/theme';
import { GlassCard, StatCard, EmptyState } from '../components';
import { getAllEntries, getWeekEntries, getMonthEntries, getSettings } from '../storage';
import { DailyEntry, EarningSource } from '../types';
import { formatCurrency, formatShortDate } from '../utils/helpers';

type FilterPeriod = 'week' | 'month' | 'all';

const EarningsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [entries, setEntries] = useState<DailyEntry[]>([]);
  const [filteredEntries, setFilteredEntries] = useState<DailyEntry[]>([]);
  const [period, setPeriod] = useState<FilterPeriod>('month');
  const [selectedSource, setSelectedSource] = useState<EarningSource | 'All'>('All');
  const [currencySymbol, setCurrencySymbol] = useState('₹');

  const loadData = useCallback(async () => {
    const all = await getAllEntries();
    const settings = await getSettings();
    setEntries(all);
    setCurrencySymbol(settings.currencySymbol);
  }, []);

  useEffect(() => {
    loadData();
    const unsub = navigation.addListener('focus', loadData);
    return unsub;
  }, [navigation, loadData]);

  // Filter entries by period and source
  useEffect(() => {
    let filtered = [...entries];
    
    if (period === 'week') {
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const weekStr = weekAgo.toISOString().split('T')[0];
      filtered = filtered.filter(e => e.date >= weekStr);
    } else if (period === 'month') {
      const monthAgo = new Date();
      monthAgo.setDate(monthAgo.getDate() - 30);
      const monthStr = monthAgo.toISOString().split('T')[0];
      filtered = filtered.filter(e => e.date >= monthStr);
    }
    
    if (selectedSource !== 'All') {
      filtered = filtered.filter(e => e.earningSource === selectedSource);
    }
    
    setFilteredEntries(filtered.sort((a, b) => b.date.localeCompare(a.date)));
  }, [entries, period, selectedSource]);

  const totalEarnings = filteredEntries.reduce((sum, e) => sum + e.earnings, 0);
  const totalExpenses = filteredEntries.reduce((sum, e) => sum + e.expenses, 0);
  const totalProfit = totalEarnings - totalExpenses;
  const avgDaily = filteredEntries.length > 0 ? totalEarnings / filteredEntries.length : 0;
  const bestDay = filteredEntries.reduce(
    (best, e) => e.earnings > best.amount ? { date: e.date, amount: e.earnings } : best,
    { date: '', amount: 0 }
  );

  // Source breakdown
  const sourceBreakdown: Record<string, number> = {};
  filteredEntries.forEach(e => {
    if (e.earnings > 0) {
      sourceBreakdown[e.earningSource] = (sourceBreakdown[e.earningSource] || 0) + e.earnings;
    }
  });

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
        <Text style={styles.title}>💰 Earnings Tracker</Text>

        {/* Period Filter */}
        <View style={styles.filterRow}>
          {(['week', 'month', 'all'] as FilterPeriod[]).map(p => (
            <TouchableOpacity
              key={p}
              style={[styles.filterChip, period === p && styles.filterChipActive]}
              onPress={() => setPeriod(p)}
            >
              <Text style={[styles.filterText, period === p && styles.filterTextActive]}>
                {p === 'week' ? 'Week' : p === 'month' ? 'Month' : 'All Time'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Main Stats */}
        <View style={styles.mainStats}>
          <GlassCard glow style={styles.mainStatCard}>
            <Text style={styles.mainStatLabel}>Total Earnings</Text>
            <Text style={styles.mainStatValue}>{formatCurrency(totalEarnings, currencySymbol)}</Text>
          </GlassCard>
          <View style={styles.statsRow}>
            <StatCard
              icon="💸"
              label="Expenses"
              value={formatCurrency(totalExpenses, currencySymbol)}
              glowColor={colors.error}
              compact
            />
            <StatCard
              icon="📈"
              label="Profit"
              value={formatCurrency(totalProfit, currencySymbol)}
              glowColor={totalProfit >= 0 ? colors.success : colors.error}
              compact
            />
          </View>
          <View style={styles.statsRow}>
            <StatCard
              icon="📊"
              label="Avg/Day"
              value={formatCurrency(Math.round(avgDaily), currencySymbol)}
              glowColor={colors.accent}
              compact
            />
            <StatCard
              icon="🏆"
              label="Best Day"
              value={formatCurrency(bestDay.amount, currencySymbol)}
              subValue={bestDay.date ? formatShortDate(bestDay.date) : ''}
              glowColor={colors.warning}
              compact
            />
          </View>
        </View>

        {/* Source Filter */}
        <Text style={styles.sectionTitle}>Filter by Source</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sourceScroll}>
          <View style={styles.sourceRow}>
            <TouchableOpacity
              style={[styles.sourceChip, selectedSource === 'All' && styles.sourceChipActive]}
              onPress={() => setSelectedSource('All')}
            >
              <Text style={[styles.sourceText, selectedSource === 'All' && styles.sourceTextActive]}>All</Text>
            </TouchableOpacity>
            {(['Freelancing', 'Editing', 'Online Store', 'Gaming', 'Business', 'Other'] as EarningSource[]).map(source => (
              <TouchableOpacity
                key={source}
                style={[styles.sourceChip, selectedSource === source && styles.sourceChipActive]}
                onPress={() => setSelectedSource(source)}
              >
                <Text style={[styles.sourceText, selectedSource === source && styles.sourceTextActive]}>
                  {source}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {/* Source Breakdown */}
        {Object.keys(sourceBreakdown).length > 0 && (
          <GlassCard style={styles.breakdownCard}>
            <Text style={styles.sectionTitle}>📊 Source Breakdown</Text>
            {Object.entries(sourceBreakdown)
              .sort((a, b) => b[1] - a[1])
              .map(([source, total]) => {
                const percentage = totalEarnings > 0 ? (total / totalEarnings) * 100 : 0;
                return (
                  <View key={source} style={styles.breakdownRow}>
                    <View style={styles.breakdownInfo}>
                      <Text style={styles.breakdownSource}>{source}</Text>
                      <Text style={styles.breakdownAmount}>{formatCurrency(total, currencySymbol)}</Text>
                    </View>
                    <View style={styles.progressBar}>
                      <View style={[styles.progressFill, { width: `${percentage}%` }]} />
                    </View>
                    <Text style={styles.breakdownPercent}>{percentage.toFixed(0)}%</Text>
                  </View>
                );
              })}
          </GlassCard>
        )}

        {/* History */}
        <Text style={styles.sectionTitle}>📅 History</Text>
        {filteredEntries.length === 0 ? (
          <EmptyState
            icon="💰"
            title="No Earnings Data"
            message="Start tracking your earnings to see analysis here."
          />
        ) : (
          filteredEntries.slice(0, 20).map(entry => (
            <GlassCard key={entry.id} style={styles.historyCard}>
              <View style={styles.historyRow}>
                <View>
                  <Text style={styles.historyDate}>{formatShortDate(entry.date)}</Text>
                  <Text style={styles.historySource}>{entry.earningSource}</Text>
                </View>
                <View style={styles.historyAmounts}>
                  <Text style={styles.historyEarning}>+{formatCurrency(entry.earnings, currencySymbol)}</Text>
                  {entry.expenses > 0 && (
                    <Text style={styles.historyExpense}>-{formatCurrency(entry.expenses, currencySymbol)}</Text>
                  )}
                </View>
              </View>
            </GlassCard>
          ))
        )}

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
  filterRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  filterChip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBackground,
  },
  filterChipActive: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(0, 212, 255, 0.15)',
  },
  filterText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
  },
  filterTextActive: {
    color: colors.primary,
  },
  mainStats: {
    marginBottom: spacing.xl,
  },
  mainStatCard: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  mainStatLabel: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginBottom: spacing.xs,
  },
  mainStatValue: {
    color: colors.success,
    fontSize: fontSize.display,
    fontWeight: fontWeight.extrabold,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    marginBottom: spacing.md,
  },
  sourceScroll: {
    marginBottom: spacing.xl,
  },
  sourceRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  sourceChip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBackground,
  },
  sourceChipActive: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(0, 212, 255, 0.15)',
  },
  sourceText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
  sourceTextActive: {
    color: colors.primary,
  },
  breakdownCard: {
    marginBottom: spacing.xl,
  },
  breakdownRow: {
    marginBottom: spacing.md,
  },
  breakdownInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  breakdownSource: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
  breakdownAmount: {
    color: colors.textPrimary,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 2,
    marginBottom: 2,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  breakdownPercent: {
    color: colors.textTertiary,
    fontSize: fontSize.xs,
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
  historySource: {
    color: colors.textTertiary,
    fontSize: fontSize.sm,
    marginTop: 2,
  },
  historyAmounts: {
    alignItems: 'flex-end',
  },
  historyEarning: {
    color: colors.success,
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  historyExpense: {
    color: colors.error,
    fontSize: fontSize.sm,
    marginTop: 2,
  },
});

export default EarningsScreen;
