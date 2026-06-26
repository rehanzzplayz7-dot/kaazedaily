// ===== Stat Card Component - Dashboard Stats =====
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, borderRadius, spacing, fontSize, fontWeight, shadows } from '../utils/theme';

interface StatCardProps {
  icon: string;
  label: string;
  value: string | number;
  subValue?: string;
  glowColor?: string;
  compact?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({
  icon,
  label,
  value,
  subValue,
  glowColor = colors.primary,
  compact = false,
}) => {
  return (
    <View style={[styles.card, { borderColor: `${glowColor}30`, shadowColor: glowColor }]}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={[styles.value, compact && styles.valueCompact]} numberOfLines={1}>
        {value}
      </Text>
      <Text style={styles.label} numberOfLines={1}>{label}</Text>
      {subValue && <Text style={styles.subValue} numberOfLines={1}>{subValue}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.cardBackground,
    borderWidth: 1,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 100,
    flex: 1,
    ...shadows.soft,
  },
  icon: {
    fontSize: 24,
    marginBottom: spacing.xs,
  },
  value: {
    color: colors.textPrimary,
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    marginBottom: 2,
  },
  valueCompact: {
    fontSize: fontSize.lg,
  },
  label: {
    color: colors.textSecondary,
    fontSize: fontSize.xs,
    textAlign: 'center',
  },
  subValue: {
    color: colors.textTertiary,
    fontSize: fontSize.xs,
    marginTop: 2,
  },
});

export default StatCard;
