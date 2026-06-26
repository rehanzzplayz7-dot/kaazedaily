// ===== Kaaze Pulse Theme - Dark Liquid Glass Design =====

export const colors = {
  // Background colors
  background: '#0a0a1a',
  backgroundSecondary: '#0d1127',
  backgroundTertiary: '#111633',

  // Card colors (semi-transparent for glassmorphism)
  cardBackground: 'rgba(15, 20, 50, 0.7)',
  cardBackgroundLight: 'rgba(25, 35, 75, 0.5)',
  cardBorder: 'rgba(100, 150, 255, 0.15)',
  cardGlow: 'rgba(0, 200, 255, 0.1)',

  // Accent colors
  primary: '#00d4ff', // Cyan
  primaryDark: '#0099cc',
  secondary: '#7c3aed', // Purple
  secondaryLight: '#a78bfa',
  accent: '#3b82f6', // Blue
  accentLight: '#60a5fa',

  // Gradient colors
  gradientStart: '#00d4ff',
  gradientMiddle: '#3b82f6',
  gradientEnd: '#7c3aed',

  // Text colors
  textPrimary: '#ffffff',
  textSecondary: '#a0aec0',
  textTertiary: '#64748b',
  textMuted: '#475569',

  // Status colors
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  info: '#3b82f6',

  // UI elements
  border: 'rgba(100, 150, 255, 0.2)',
  borderLight: 'rgba(100, 150, 255, 0.1)',
  overlay: 'rgba(0, 0, 0, 0.5)',
  inputBackground: 'rgba(15, 20, 50, 0.8)',
  tabBar: 'rgba(10, 15, 40, 0.95)',

  // Glow colors
  glowCyan: 'rgba(0, 212, 255, 0.3)',
  glowPurple: 'rgba(124, 58, 237, 0.3)',
  glowBlue: 'rgba(59, 130, 246, 0.3)',

  // Mood colors
  moodHappy: '#10b981',
  moodNormal: '#3b82f6',
  moodSad: '#6366f1',
  moodAngry: '#ef4444',
  moodTired: '#f59e0b',
  moodMotivated: '#00d4ff',
  moodStressed: '#ec4899',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const borderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
};

export const fontSize = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 18,
  xxl: 22,
  xxxl: 28,
  display: 36,
};

export const fontWeight = {
  normal: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
};

export const shadows = {
  glow: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  soft: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
};

// Glassmorphism styles
export const glass = {
  card: {
    backgroundColor: colors.cardBackground,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: borderRadius.lg,
  },
  cardGlow: {
    backgroundColor: colors.cardBackground,
    borderWidth: 1,
    borderColor: colors.glowCyan,
    borderRadius: borderRadius.lg,
    ...shadows.glow,
  },
  input: {
    backgroundColor: colors.inputBackground,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
  },
};

export default {
  colors,
  spacing,
  borderRadius,
  fontSize,
  fontWeight,
  shadows,
  glass,
};
