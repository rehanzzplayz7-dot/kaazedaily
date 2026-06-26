// ===== Home Dashboard Screen =====
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../utils/theme';
import { GlassCard, StatCard, EmptyState } from '../components';
import { getAllEntries, getEntryByDate, getSettings } from '../storage';
import { DailyEntry, AppSettings } from '../types';
import {
  getTodayDate,
  formatDate,
  formatCurrency,
  calculateStreak,
  getMoodEmoji,
} from '../utils/helpers';

interface HomeScreenProps {
  navigation: any;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const [todayEntry, setTodayEntry] = useState<DailyEntry | null>(null);
  const [entries, setEntries] = useState<DailyEntry[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [streak, setStreak] = useState({ current: 0, longest: 0 });
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const allEntries = await getAllEntries();
      const today = await getEntryByDate(getTodayDate());
      const appSettings = await getSettings();
      
      setEntries(allEntries);
      setTodayEntry(today);
      setSettings(appSettings);
      
      const dates = allEntries.map(e => e.date);
      setStreak(calculateStreak(dates));
    } catch (error) {
      console.error('Error loading home data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    // Reload on focus
    const unsubscribe = navigation.addListener('focus', loadData);
    return unsubscribe;
  }, [navigation, loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const currencySymbol = settings?.currencySymbol || '₹';

  // Calculate weekly earnings
  const weekEntries = entries.filter(e => {
    const entryDate = new Date(e.date);
    const today = new Date();
    const weekAgo = new Date(today);
    weekAgo.setDate(today.getDate() - 7);
    return entryDate >= weekAgo;
  });
  const weeklyEarnings = weekEntries.reduce((sum, e) => sum + e.earnings, 0);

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
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              {settings?.userName ? `Hey, ${settings.userName}` : 'Welcome back'}
            </Text>
            <Text style={styles.date}>{formatDate(getTodayDate())}</Text>
          </View>
          <View style={styles.streakBadge}>
            <Text style={styles.streakIcon}>🔥</Text>
            <Text style={styles.streakNumber}>{streak.current}</Text>
          </View>
        </View>

        {/* Quick Stats Row */}
        <View style={styles.statsRow}>
          <StatCard
            icon="💰"
            label="Earnings"
            value={formatCurrency(todayEntry?.earnings || 0, currencySymbol)}
            glowColor={colors.success}
          />
          <StatCard
            icon="📊"
            label="Profit"
            value={formatCurrency(todayEntry?.profit || 0, currencySymbol)}
            glowColor={colors.primary}
          />
          <StatCard
            icon="😴"
            label="Sleep"
            value={todayEntry?.totalSleepDuration ? `${todayEntry.totalSleepDuration.toFixed(1)}h` : '--'}
            glowColor={colors.accent}
          />
        </View>

        {/* Second Stats Row */}
        <View style={styles.statsRow}>
          <StatCard
            icon={todayEntry ? getMoodEmoji(todayEntry.mood) : '😐'}
            label="Mood"
            value={todayEntry?.mood || '--'}
            glowColor={colors.secondary}
            compact
          />
          <StatCard
            icon="⚡"
            label="Productivity"
            value={todayEntry?.productivityRating ? `${todayEntry.productivityRating}/10` : '--'}
            glowColor={colors.warning}
          />
          <StatCard
            icon="🎯"
            label="Goal"
            value={todayEntry?.dailyGoalCompleted ? '✅' : '❌'}
            glowColor={colors.info}
          />
        </View>

        {/* Weekly Overview Card */}
        <GlassCard style={styles.overviewCard} glow>
          <View style={styles.overviewHeader}>
            <Text style={styles.overviewTitle}>📈 This Week</Text>
            <Text style={styles.overviewValue}>
              {formatCurrency(weeklyEarnings, currencySymbol)}
            </Text>
          </View>
          <View style={styles.overviewStats}>
            <View style={styles.overviewStat}>
              <Text style={styles.overviewStatValue}>{weekEntries.length}</Text>
              <Text style={styles.overviewStatLabel}>Days Tracked</Text>
            </View>
            <View style={styles.overviewStat}>
              <Text style={styles.overviewStatValue}>{streak.longest}</Text>
              <Text style={styles.overviewStatLabel}>Best Streak</Text>
            </View>
            <View style={styles.overviewStat}>
              <Text style={styles.overviewStatValue}>{entries.length}</Text>
              <Text style={styles.overviewStatLabel}>Total Entries</Text>
            </View>
          </View>
        </GlassCard>

        {/* Today's Summary */}
        {todayEntry ? (
          <GlassCard style={styles.summaryCard}>
            <Text style={styles.sectionTitle}>📝 Today's Summary</Text>
            {todayEntry.whatIDid ? (
              <Text style={styles.summaryText} numberOfLines={3}>
                {todayEntry.whatIDid}
              </Text>
            ) : null}
            <View style={styles.summaryMeta}>
              {todayEntry.wakeTime ? (
                <Text style={styles.metaItem}>⏰ Woke: {todayEntry.wakeTime}</Text>
              ) : null}
              {todayEntry.earningSource !== 'Other' ? (
                <Text style={styles.metaItem}>💼 {todayEntry.earningSource}</Text>
              ) : null}
            </View>
          </GlassCard>
        ) : (
          <GlassCard style={styles.summaryCard}>
            <EmptyState
              icon="📝"
              title="No Entry Today"
              message="Add today's entry to start tracking!"
            />
          </GlassCard>
        )}

        {/* Spacer for floating buttons */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Floating Action Buttons */}
      <View style={styles.fabContainer}>
        <TouchableOpacity
          style={styles.fabSecondary}
          onPress={() => navigation.navigate('AI')}
          activeOpacity={0.8}
        >
          <Text style={styles.fabText}>🤖 Ask AI</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.fabPrimary}
          onPress={() => navigation.navigate('Entry')}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={[colors.primary, colors.accent]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.fabGradient}
          >
            <Text style={styles.fabPrimaryText}>+ Add Entry</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingTop: spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  greeting: {
    color: colors.textPrimary,
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
  },
  date: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginTop: 4,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 150, 50, 0.15)',
    borderRadius: borderRadius.xl,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(255, 150, 50, 0.3)',
  },
  streakIcon: {
    fontSize: 16,
    marginRight: 4,
  },
  streakNumber: {
    color: '#ff9632',
    fontSize: fontSize.lg,
    fontWeight: fontWeight.bold,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  overviewCard: {
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  overviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  overviewTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
  },
  overviewValue: {
    color: colors.success,
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
  },
  overviewStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  overviewStat: {
    alignItems: 'center',
  },
  overviewStatValue: {
    color: colors.textPrimary,
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
  },
  overviewStatLabel: {
    color: colors.textTertiary,
    fontSize: fontSize.xs,
    marginTop: 4,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    marginBottom: spacing.md,
  },
  summaryCard: {
    marginBottom: spacing.lg,
  },
  summaryText: {
    color: colors.textSecondary,
    fontSize: fontSize.md,
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  summaryMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  metaItem: {
    color: colors.textTertiary,
    fontSize: fontSize.sm,
  },
  fabContainer: {
    position: 'absolute',
    bottom: spacing.xxl,
    right: spacing.lg,
    left: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  fabSecondary: {
    backgroundColor: 'rgba(124, 58, 237, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(124, 58, 237, 0.4)',
    borderRadius: borderRadius.xl,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabText: {
    color: colors.secondaryLight,
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  fabPrimary: {
    flex: 1,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
  },
  fabGradient: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.xl,
  },
  fabPrimaryText: {
    color: '#ffffff',
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
  },
});

export default HomeScreen;
