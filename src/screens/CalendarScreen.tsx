// ===== Calendar / History Screen =====
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../utils/theme';
import { GlassCard, EmptyState } from '../components';
import { getAllEntries } from '../storage';
import { DailyEntry, Mood } from '../types';
import { getDaysInMonth, getFirstDayOfMonth, getMoodEmoji, formatCurrency } from '../utils/helpers';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const CalendarScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [entries, setEntries] = useState<DailyEntry[]>([]);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedEntry, setSelectedEntry] = useState<DailyEntry | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMood, setFilterMood] = useState<Mood | 'All'>('All');

  const loadData = useCallback(async () => {
    const all = await getAllEntries();
    setEntries(all);
  }, []);

  useEffect(() => {
    loadData();
    const unsub = navigation.addListener('focus', loadData);
    return unsub;
  }, [navigation, loadData]);

  // Get entries map for quick lookup
  const entryMap = new Map<string, DailyEntry>();
  entries.forEach(e => entryMap.set(e.date, e));

  // Calendar grid
  const daysInMonth = getDaysInMonth(selectedYear, selectedMonth);
  const firstDay = getFirstDayOfMonth(selectedYear, selectedMonth);
  
  const calendarDays: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) calendarDays.push(null);
  for (let i = 1; i <= daysInMonth; i++) calendarDays.push(i);

  const navigateMonth = (direction: number) => {
    let newMonth = selectedMonth + direction;
    let newYear = selectedYear;
    if (newMonth > 11) { newMonth = 0; newYear++; }
    if (newMonth < 0) { newMonth = 11; newYear--; }
    setSelectedMonth(newMonth);
    setSelectedYear(newYear);
    setSelectedEntry(null);
  };

  const handleDayPress = (day: number) => {
    const dateStr = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const entry = entryMap.get(dateStr);
    setSelectedEntry(entry || null);
  };

  // Filtered entries for search
  const filteredEntries = entries.filter(e => {
    let matches = true;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      matches = (
        e.whatIDid.toLowerCase().includes(query) ||
        e.whatHappened.toLowerCase().includes(query) ||
        e.customNotes.toLowerCase().includes(query) ||
        e.importantMemories.toLowerCase().includes(query) ||
        e.thingsLearned.toLowerCase().includes(query)
      );
    }
    if (filterMood !== 'All') {
      matches = matches && e.mood === filterMood;
    }
    return matches;
  }).sort((a, b) => b.date.localeCompare(a.date));

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0a0a1a', '#0d1127', '#0a0a1a']} style={StyleSheet.absoluteFill} />
      
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>📅 Calendar</Text>

        {/* Month Navigation */}
        <View style={styles.monthNav}>
          <TouchableOpacity onPress={() => navigateMonth(-1)} style={styles.navBtn}>
            <Text style={styles.navBtnText}>‹</Text>
          </TouchableOpacity>
          <Text style={styles.monthTitle}>{MONTHS[selectedMonth]} {selectedYear}</Text>
          <TouchableOpacity onPress={() => navigateMonth(1)} style={styles.navBtn}>
            <Text style={styles.navBtnText}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Calendar Grid */}
        <GlassCard style={styles.calendarCard}>
          {/* Day headers */}
          <View style={styles.dayHeaders}>
            {DAYS.map(day => (
              <Text key={day} style={styles.dayHeader}>{day}</Text>
            ))}
          </View>
          
          {/* Days grid */}
          <View style={styles.daysGrid}>
            {calendarDays.map((day, index) => {
              if (day === null) {
                return <View key={`empty-${index}`} style={styles.dayCell} />;
              }
              
              const dateStr = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const hasEntry = entryMap.has(dateStr);
              const isToday = dateStr === new Date().toISOString().split('T')[0];
              const isSelected = selectedEntry?.date === dateStr;
              
              return (
                <TouchableOpacity
                  key={`day-${day}`}
                  style={[
                    styles.dayCell,
                    isToday && styles.dayCellToday,
                    isSelected && styles.dayCellSelected,
                  ]}
                  onPress={() => handleDayPress(day)}
                >
                  <Text style={[
                    styles.dayText,
                    isToday && styles.dayTextToday,
                    isSelected && styles.dayTextSelected,
                  ]}>
                    {day}
                  </Text>
                  {hasEntry && <View style={[styles.entryDot, isSelected && styles.entryDotSelected]} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </GlassCard>

        {/* Selected Entry Preview */}
        {selectedEntry && (
          <GlassCard glow style={styles.entryPreview}>
            <View style={styles.previewHeader}>
              <Text style={styles.previewDate}>{selectedEntry.date}</Text>
              <Text style={styles.previewMood}>{getMoodEmoji(selectedEntry.mood)} {selectedEntry.mood}</Text>
            </View>
            {selectedEntry.whatIDid && (
              <Text style={styles.previewText} numberOfLines={2}>{selectedEntry.whatIDid}</Text>
            )}
            <View style={styles.previewStats}>
              {selectedEntry.earnings > 0 && (
                <Text style={styles.previewStat}>💰 {formatCurrency(selectedEntry.earnings)}</Text>
              )}
              {selectedEntry.totalSleepDuration > 0 && (
                <Text style={styles.previewStat}>😴 {selectedEntry.totalSleepDuration.toFixed(1)}h</Text>
              )}
              <Text style={styles.previewStat}>⚡ {selectedEntry.productivityRating}/10</Text>
            </View>
            <TouchableOpacity
              style={styles.editBtn}
              onPress={() => navigation.navigate('Entry', { date: selectedEntry.date, entryId: selectedEntry.id })}
            >
              <Text style={styles.editBtnText}>View / Edit Entry →</Text>
            </TouchableOpacity>
          </GlassCard>
        )}

        {/* Search */}
        <View style={styles.searchSection}>
          <Text style={styles.sectionTitle}>🔍 Search Entries</Text>
          <View style={styles.searchInput}>
            <TextInput
              style={styles.searchTextInput}
              placeholder="Search notes, memories, learnings..."
              placeholderTextColor={colors.textTertiary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {/* Mood Filter */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.moodFilter}>
            <TouchableOpacity
              style={[styles.moodChip, filterMood === 'All' && styles.moodChipActive]}
              onPress={() => setFilterMood('All')}
            >
              <Text style={[styles.moodChipText, filterMood === 'All' && styles.moodChipTextActive]}>All</Text>
            </TouchableOpacity>
            {(['Happy', 'Normal', 'Sad', 'Angry', 'Tired', 'Motivated', 'Stressed'] as Mood[]).map(m => (
              <TouchableOpacity
                key={m}
                style={[styles.moodChip, filterMood === m && styles.moodChipActive]}
                onPress={() => setFilterMood(m)}
              >
                <Text style={[styles.moodChipText, filterMood === m && styles.moodChipTextActive]}>
                  {getMoodEmoji(m)} {m}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Filtered Results */}
        {(searchQuery || filterMood !== 'All') && (
          <View>
            <Text style={styles.resultCount}>{filteredEntries.length} entries found</Text>
            {filteredEntries.slice(0, 10).map(entry => (
              <TouchableOpacity
                key={entry.id}
                onPress={() => navigation.navigate('Entry', { date: entry.date, entryId: entry.id })}
              >
                <GlassCard style={styles.resultCard}>
                  <View style={styles.resultRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.resultDate}>{entry.date} {getMoodEmoji(entry.mood)}</Text>
                      <Text style={styles.resultText} numberOfLines={2}>
                        {entry.whatIDid || entry.whatHappened || entry.customNotes || 'No notes'}
                      </Text>
                    </View>
                  </View>
                </GlassCard>
              </TouchableOpacity>
            ))}
          </View>
        )}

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
    marginBottom: spacing.lg,
  },
  monthNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  navBtn: {
    padding: spacing.md,
  },
  navBtnText: {
    color: colors.primary,
    fontSize: 28,
    fontWeight: fontWeight.bold,
  },
  monthTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.xl,
    fontWeight: fontWeight.semibold,
  },
  calendarCard: {
    marginBottom: spacing.lg,
  },
  dayHeaders: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
  },
  dayHeader: {
    flex: 1,
    textAlign: 'center',
    color: colors.textTertiary,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  dayCellToday: {
    backgroundColor: 'rgba(0, 212, 255, 0.1)',
    borderRadius: borderRadius.full,
  },
  dayCellSelected: {
    backgroundColor: 'rgba(0, 212, 255, 0.2)',
    borderRadius: borderRadius.full,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  dayText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
  dayTextToday: {
    color: colors.primary,
    fontWeight: fontWeight.bold,
  },
  dayTextSelected: {
    color: colors.primary,
    fontWeight: fontWeight.bold,
  },
  entryDot: {
    position: 'absolute',
    bottom: 4,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
  entryDotSelected: {
    backgroundColor: '#fff',
  },
  entryPreview: {
    marginBottom: spacing.xl,
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  previewDate: {
    color: colors.textPrimary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  previewMood: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
  previewText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
  previewStats: {
    flexDirection: 'row',
    gap: spacing.lg,
    marginBottom: spacing.md,
  },
  previewStat: {
    color: colors.textTertiary,
    fontSize: fontSize.sm,
  },
  editBtn: {
    alignSelf: 'flex-end',
  },
  editBtnText: {
    color: colors.primary,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  searchSection: {
    marginTop: spacing.lg,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    marginBottom: spacing.md,
  },
  searchInput: {
    backgroundColor: colors.inputBackground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },
  searchTextInput: {
    color: colors.textPrimary,
    fontSize: fontSize.md,
    padding: spacing.md,
  },
  moodFilter: {
    marginBottom: spacing.lg,
  },
  moodChip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBackground,
    marginRight: spacing.sm,
  },
  moodChipActive: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(0, 212, 255, 0.15)',
  },
  moodChipText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
  moodChipTextActive: {
    color: colors.primary,
  },
  resultCount: {
    color: colors.textTertiary,
    fontSize: fontSize.sm,
    marginBottom: spacing.md,
  },
  resultCard: {
    marginBottom: spacing.sm,
    padding: spacing.md,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  resultDate: {
    color: colors.textPrimary,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    marginBottom: 4,
  },
  resultText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    lineHeight: 18,
  },
});

export default CalendarScreen;
