// ===== Mood Selector Component =====
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Mood } from '../types';
import { colors, borderRadius, spacing, fontSize, fontWeight } from '../utils/theme';
import { getMoodEmoji, getMoodColor } from '../utils/helpers';

interface MoodSelectorProps {
  selected: Mood;
  onSelect: (mood: Mood) => void;
}

const MOODS: Mood[] = ['Happy', 'Normal', 'Sad', 'Angry', 'Tired', 'Motivated', 'Stressed'];

const MoodSelector: React.FC<MoodSelectorProps> = ({ selected, onSelect }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Mood</Text>
      <View style={styles.grid}>
        {MOODS.map((mood) => {
          const isSelected = selected === mood;
          const moodColor = getMoodColor(mood);
          
          return (
            <TouchableOpacity
              key={mood}
              onPress={() => onSelect(mood)}
              style={[
                styles.moodItem,
                isSelected && { borderColor: moodColor, backgroundColor: `${moodColor}20` },
              ]}
              activeOpacity={0.7}
            >
              <Text style={styles.emoji}>{getMoodEmoji(mood)}</Text>
              <Text style={[styles.moodText, isSelected && { color: moodColor }]}>
                {mood}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.lg,
  },
  label: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    marginBottom: spacing.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  moodItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBackground,
  },
  emoji: {
    fontSize: 16,
  },
  moodText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
});

export default MoodSelector;
