// ===== Add/Edit Daily Entry Screen =====
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../utils/theme';
import { GlassCard, GlassInput, GradientButton, MoodSelector } from '../components';
import { saveEntry, getEntryByDate, getEntryById, deleteEntry, saveDraft, getDraft, clearDraft } from '../storage';
import { DailyEntry, Mood, EarningSource, CustomField } from '../types';
import { getTodayDate, calculateSleepDuration, generateId } from '../utils/helpers';

interface EntryScreenProps {
  navigation: any;
  route: any;
}

const EARNING_SOURCES: EarningSource[] = ['Freelancing', 'Editing', 'Online Store', 'Gaming', 'Business', 'Other'];

const EntryScreen: React.FC<EntryScreenProps> = ({ navigation, route }) => {
  const editDate = route?.params?.date;
  const editId = route?.params?.entryId;
  
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // Form state
  const [date, setDate] = useState(editDate || getTodayDate());
  const [whatIDid, setWhatIDid] = useState('');
  const [whatHappened, setWhatHappened] = useState('');
  const [earnings, setEarnings] = useState('');
  const [expenses, setExpenses] = useState('');
  const [earningSource, setEarningSource] = useState<EarningSource>('Other');
  const [sleepTime, setSleepTime] = useState('');
  const [wakeTime, setWakeTime] = useState('');
  const [mood, setMood] = useState<Mood>('Normal');
  const [food, setFood] = useState('');
  const [exerciseTime, setExerciseTime] = useState('');
  const [gamingTime, setGamingTime] = useState('');
  const [screenTime, setScreenTime] = useState('');
  const [importantMemories, setImportantMemories] = useState('');
  const [mistakes, setMistakes] = useState('');
  const [thingsLearned, setThingsLearned] = useState('');
  const [tomorrowPlan, setTomorrowPlan] = useState('');
  const [dailyGoalCompleted, setDailyGoalCompleted] = useState(false);
  const [productivityRating, setProductivityRating] = useState('5');
  const [customNotes, setCustomNotes] = useState('');
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [entryId, setEntryId] = useState<string | undefined>(undefined);

  // Load existing entry for editing
  const loadEntry = useCallback(async () => {
    let entry: DailyEntry | null = null;
    
    if (editId) {
      entry = await getEntryById(editId);
    } else if (editDate) {
      entry = await getEntryByDate(editDate);
    } else {
      // Check for today's entry
      entry = await getEntryByDate(getTodayDate());
      // Also check for draft
      if (!entry) {
        const draft = await getDraft();
        if (draft) {
          populateForm(draft as DailyEntry);
          return;
        }
      }
    }
    
    if (entry) {
      setIsEditing(true);
      populateForm(entry);
    }
  }, [editDate, editId]);

  const populateForm = (entry: Partial<DailyEntry>) => {
    if (entry.id) setEntryId(entry.id);
    if (entry.date) setDate(entry.date);
    if (entry.whatIDid) setWhatIDid(entry.whatIDid);
    if (entry.whatHappened) setWhatHappened(entry.whatHappened);
    if (entry.earnings) setEarnings(entry.earnings.toString());
    if (entry.expenses) setExpenses(entry.expenses.toString());
    if (entry.earningSource) setEarningSource(entry.earningSource);
    if (entry.sleepTime) setSleepTime(entry.sleepTime);
    if (entry.wakeTime) setWakeTime(entry.wakeTime);
    if (entry.mood) setMood(entry.mood);
    if (entry.food) setFood(entry.food);
    if (entry.exerciseTime) setExerciseTime(entry.exerciseTime.toString());
    if (entry.gamingTime) setGamingTime(entry.gamingTime.toString());
    if (entry.screenTime) setScreenTime(entry.screenTime.toString());
    if (entry.importantMemories) setImportantMemories(entry.importantMemories);
    if (entry.mistakes) setMistakes(entry.mistakes);
    if (entry.thingsLearned) setThingsLearned(entry.thingsLearned);
    if (entry.tomorrowPlan) setTomorrowPlan(entry.tomorrowPlan);
    if (entry.dailyGoalCompleted) setDailyGoalCompleted(entry.dailyGoalCompleted);
    if (entry.productivityRating) setProductivityRating(entry.productivityRating.toString());
    if (entry.customNotes) setCustomNotes(entry.customNotes);
    if (entry.customFields) setCustomFields(entry.customFields);
  };

  useEffect(() => {
    loadEntry();
  }, [loadEntry]);

  // Auto-save draft every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isEditing) {
        saveDraft({
          date,
          whatIDid,
          whatHappened,
          earnings: parseFloat(earnings) || 0,
          expenses: parseFloat(expenses) || 0,
          earningSource,
          sleepTime,
          wakeTime,
          mood,
          food,
          exerciseTime: parseInt(exerciseTime) || 0,
          gamingTime: parseInt(gamingTime) || 0,
          screenTime: parseInt(screenTime) || 0,
          importantMemories,
          mistakes,
          thingsLearned,
          tomorrowPlan,
          dailyGoalCompleted,
          productivityRating: parseInt(productivityRating) || 5,
          customNotes,
          customFields,
        });
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [date, whatIDid, whatHappened, earnings, expenses, earningSource, sleepTime, wakeTime, mood, food, exerciseTime, gamingTime, screenTime, importantMemories, mistakes, thingsLearned, tomorrowPlan, dailyGoalCompleted, productivityRating, customNotes]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const earningsNum = parseFloat(earnings) || 0;
      const expensesNum = parseFloat(expenses) || 0;
      const sleepDuration = calculateSleepDuration(sleepTime, wakeTime);
      
      await saveEntry({
        id: entryId,
        date,
        whatIDid,
        whatHappened,
        earnings: earningsNum,
        expenses: expensesNum,
        profit: earningsNum - expensesNum,
        earningSource,
        sleepTime,
        wakeTime,
        totalSleepDuration: sleepDuration,
        mood,
        food,
        exerciseTime: parseInt(exerciseTime) || 0,
        gamingTime: parseInt(gamingTime) || 0,
        screenTime: parseInt(screenTime) || 0,
        importantMemories,
        mistakes,
        thingsLearned,
        tomorrowPlan,
        dailyGoalCompleted,
        productivityRating: parseInt(productivityRating) || 5,
        customNotes,
        customFields,
      });
      
      await clearDraft();
      Alert.alert('Saved!', 'Your entry has been saved successfully.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to save entry. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!entryId) return;
    Alert.alert(
      'Delete Entry',
      'Are you sure you want to delete this entry? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteEntry(entryId);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const addCustomField = () => {
    setCustomFields([
      ...customFields,
      { id: generateId(), label: '', value: '', type: 'text' },
    ]);
  };

  const updateCustomField = (id: string, key: 'label' | 'value', val: string) => {
    setCustomFields(customFields.map(f => f.id === id ? { ...f, [key]: val } : f));
  };

  const removeCustomField = (id: string) => {
    setCustomFields(customFields.filter(f => f.id !== id));
  };

  // Calculate profit preview
  const profitPreview = (parseFloat(earnings) || 0) - (parseFloat(expenses) || 0);
  const sleepPreview = calculateSleepDuration(sleepTime, wakeTime);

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
        {/* Header */}
        <Text style={styles.title}>
          {isEditing ? '✏️ Edit Entry' : '📝 New Entry'}
        </Text>
        <Text style={styles.subtitle}>{date}</Text>

        {/* What I Did */}
        <GlassInput
          label="What I did today"
          placeholder="Describe what you worked on..."
          value={whatIDid}
          onChangeText={setWhatIDid}
          multiline
          numberOfLines={3}
          style={{ minHeight: 80, textAlignVertical: 'top' }}
        />

        {/* What Happened */}
        <GlassInput
          label="What happened today"
          placeholder="Notable events..."
          value={whatHappened}
          onChangeText={setWhatHappened}
          multiline
          numberOfLines={2}
          style={{ minHeight: 60, textAlignVertical: 'top' }}
        />

        {/* Earnings Section */}
        <GlassCard style={styles.section}>
          <Text style={styles.sectionTitle}>💰 Earnings</Text>
          
          <View style={styles.row}>
            <View style={styles.halfInput}>
              <GlassInput
                label="Earnings"
                placeholder="0"
                value={earnings}
                onChangeText={setEarnings}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.halfInput}>
              <GlassInput
                label="Expenses"
                placeholder="0"
                value={expenses}
                onChangeText={setExpenses}
                keyboardType="numeric"
              />
            </View>
          </View>
          
          <Text style={[styles.profitText, profitPreview >= 0 ? styles.profitPositive : styles.profitNegative]}>
            Profit: ₹{profitPreview.toLocaleString()}
          </Text>

          {/* Earning Source */}
          <Text style={styles.fieldLabel}>Earning Source</Text>
          <View style={styles.sourceGrid}>
            {EARNING_SOURCES.map(source => (
              <TouchableOpacity
                key={source}
                style={[
                  styles.sourceChip,
                  earningSource === source && styles.sourceChipActive,
                ]}
                onPress={() => setEarningSource(source)}
              >
                <Text style={[
                  styles.sourceText,
                  earningSource === source && styles.sourceTextActive,
                ]}>
                  {source}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </GlassCard>

        {/* Sleep Section */}
        <GlassCard style={styles.section}>
          <Text style={styles.sectionTitle}>😴 Sleep</Text>
          <View style={styles.row}>
            <View style={styles.halfInput}>
              <GlassInput
                label="Sleep Time"
                placeholder="23:00"
                value={sleepTime}
                onChangeText={setSleepTime}
              />
            </View>
            <View style={styles.halfInput}>
              <GlassInput
                label="Wake Time"
                placeholder="07:00"
                value={wakeTime}
                onChangeText={setWakeTime}
              />
            </View>
          </View>
          {sleepPreview > 0 && (
            <Text style={styles.sleepDuration}>
              Total sleep: {sleepPreview.toFixed(1)} hours
              {sleepPreview < 6 ? ' ⚠️ Low' : sleepPreview > 10 ? ' ⚠️ High' : ' ✅'}
            </Text>
          )}
        </GlassCard>

        {/* Mood */}
        <MoodSelector selected={mood} onSelect={setMood} />

        {/* Activities */}
        <GlassCard style={styles.section}>
          <Text style={styles.sectionTitle}>🏃 Activities</Text>
          <GlassInput
            label="Food eaten"
            placeholder="Breakfast, lunch, dinner..."
            value={food}
            onChangeText={setFood}
          />
          <View style={styles.row}>
            <View style={styles.thirdInput}>
              <GlassInput
                label="Exercise (min)"
                placeholder="0"
                value={exerciseTime}
                onChangeText={setExerciseTime}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.thirdInput}>
              <GlassInput
                label="Gaming (min)"
                placeholder="0"
                value={gamingTime}
                onChangeText={setGamingTime}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.thirdInput}>
              <GlassInput
                label="Screen (min)"
                placeholder="0"
                value={screenTime}
                onChangeText={setScreenTime}
                keyboardType="numeric"
              />
            </View>
          </View>
        </GlassCard>

        {/* Reflections */}
        <GlassCard style={styles.section}>
          <Text style={styles.sectionTitle}>💭 Reflections</Text>
          <GlassInput
            label="Important memories"
            placeholder="What do you want to remember?"
            value={importantMemories}
            onChangeText={setImportantMemories}
            multiline
            style={{ minHeight: 60, textAlignVertical: 'top' }}
          />
          <GlassInput
            label="Mistakes made today"
            placeholder="What could you have done better?"
            value={mistakes}
            onChangeText={setMistakes}
            multiline
            style={{ minHeight: 60, textAlignVertical: 'top' }}
          />
          <GlassInput
            label="Things I learned today"
            placeholder="New knowledge or insights..."
            value={thingsLearned}
            onChangeText={setThingsLearned}
            multiline
            style={{ minHeight: 60, textAlignVertical: 'top' }}
          />
          <GlassInput
            label="Tomorrow's plan"
            placeholder="What will you do tomorrow?"
            value={tomorrowPlan}
            onChangeText={setTomorrowPlan}
            multiline
            style={{ minHeight: 60, textAlignVertical: 'top' }}
          />
        </GlassCard>

        {/* Productivity & Goal */}
        <GlassCard style={styles.section}>
          <Text style={styles.sectionTitle}>⚡ Productivity</Text>
          
          <GlassInput
            label={`Productivity Rating (${productivityRating}/10)`}
            placeholder="1-10"
            value={productivityRating}
            onChangeText={(val) => {
              const num = parseInt(val);
              if (!val) setProductivityRating('');
              else if (num >= 1 && num <= 10) setProductivityRating(val);
            }}
            keyboardType="numeric"
          />
          
          <View style={styles.goalRow}>
            <Text style={styles.goalLabel}>Daily goal completed?</Text>
            <Switch
              value={dailyGoalCompleted}
              onValueChange={setDailyGoalCompleted}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={dailyGoalCompleted ? '#fff' : colors.textTertiary}
            />
          </View>
        </GlassCard>

        {/* Custom Notes */}
        <GlassInput
          label="Custom Notes"
          placeholder="School, work, business, personal notes..."
          value={customNotes}
          onChangeText={setCustomNotes}
          multiline
          numberOfLines={3}
          style={{ minHeight: 80, textAlignVertical: 'top' }}
        />

        {/* Custom Fields */}
        {customFields.length > 0 && (
          <GlassCard style={styles.section}>
            <Text style={styles.sectionTitle}>📋 Custom Fields</Text>
            {customFields.map(field => (
              <View key={field.id} style={styles.customFieldRow}>
                <View style={styles.customFieldInputs}>
                  <GlassInput
                    placeholder="Label"
                    value={field.label}
                    onChangeText={(val) => updateCustomField(field.id, 'label', val)}
                    containerStyle={{ flex: 1, marginBottom: 0 }}
                  />
                  <GlassInput
                    placeholder="Value"
                    value={field.value}
                    onChangeText={(val) => updateCustomField(field.id, 'value', val)}
                    containerStyle={{ flex: 1, marginBottom: 0 }}
                  />
                </View>
                <TouchableOpacity onPress={() => removeCustomField(field.id)}>
                  <Text style={styles.removeBtn}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}
          </GlassCard>
        )}

        <TouchableOpacity style={styles.addFieldBtn} onPress={addCustomField}>
          <Text style={styles.addFieldText}>+ Add Custom Field</Text>
        </TouchableOpacity>

        {/* Action Buttons */}
        <View style={styles.actions}>
          <GradientButton
            title={isEditing ? 'Update Entry' : 'Save Entry'}
            onPress={handleSave}
            loading={saving}
            size="lg"
          />
          
          {isEditing && entryId && (
            <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
              <Text style={styles.deleteBtnText}>🗑️ Delete Entry</Text>
            </TouchableOpacity>
          )}
        </View>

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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingTop: spacing.xxl,
  },
  title: {
    color: colors.textPrimary,
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.bold,
    marginBottom: spacing.xs,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: fontSize.md,
    marginBottom: spacing.xxl,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  halfInput: {
    flex: 1,
  },
  thirdInput: {
    flex: 1,
  },
  profitText: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.bold,
    marginTop: -spacing.sm,
  },
  profitPositive: {
    color: colors.success,
  },
  profitNegative: {
    color: colors.error,
  },
  fieldLabel: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  sourceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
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
    fontWeight: fontWeight.semibold,
  },
  sleepDuration: {
    color: colors.textSecondary,
    fontSize: fontSize.md,
    marginTop: -spacing.sm,
  },
  goalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  goalLabel: {
    color: colors.textSecondary,
    fontSize: fontSize.md,
  },
  customFieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  customFieldInputs: {
    flex: 1,
    flexDirection: 'row',
    gap: spacing.sm,
  },
  removeBtn: {
    color: colors.error,
    fontSize: 18,
    paddingHorizontal: spacing.sm,
  },
  addFieldBtn: {
    alignItems: 'center',
    paddingVertical: spacing.md,
    marginBottom: spacing.xxl,
  },
  addFieldText: {
    color: colors.primary,
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
  actions: {
    gap: spacing.lg,
    marginTop: spacing.md,
  },
  deleteBtn: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  deleteBtnText: {
    color: colors.error,
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
  },
});

export default EntryScreen;
