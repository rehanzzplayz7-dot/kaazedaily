// ===== Glass Card Component - Glassmorphism Card =====
import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { colors, borderRadius, spacing, shadows } from '../utils/theme';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  glow?: boolean;
  glowColor?: string;
}

const GlassCard: React.FC<GlassCardProps> = ({ children, style, glow = false, glowColor }) => {
  return (
    <View
      style={[
        styles.card,
        glow && styles.cardGlow,
        glowColor ? { borderColor: glowColor, shadowColor: glowColor } : undefined,
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.cardBackground,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    ...shadows.card,
  },
  cardGlow: {
    borderColor: colors.glowCyan,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
});

export default GlassCard;
