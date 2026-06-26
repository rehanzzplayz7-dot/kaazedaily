// ===== Settings Screen =====
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, spacing, fontSize, fontWeight, borderRadius } from '../utils/theme';
import { GlassCard, GlassInput, GradientButton } from '../components';
import { getSettings, saveSettings, exportAllData, clearAllData, insertSampleData } from '../storage';
import { AppSettings } from '../types';
import { DEFAULT_SETTINGS } from '../storage';

const CURRENCIES = [
  { label: '₹ INR (Indian Rupee)', value: 'INR', symbol: '₹' },
  { label: '$ USD (US Dollar)', value: 'USD', symbol: '$' },
  { label: '€ EUR (Euro)', value: 'EUR', symbol: '€' },
  { label: '£ GBP (British Pound)', value: 'GBP', symbol: '£' },
  { label: '¥ JPY (Japanese Yen)', value: 'JPY', symbol: '¥' },
];

const ACCENT_COLORS = [
  { label: 'Cyan', value: '#00d4ff' },
  { label: 'Purple', value: '#7c3aed' },
  { label: 'Blue', value: '#3b82f6' },
  { label: 'Green', value: '#10b981' },
  { label: 'Orange', value: '#f59e0b' },
  { label: 'Pink', value: '#ec4899' },
];

const SettingsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [saving, setSaving] = useState(false);

  const loadSettings = useCallback(async () => {
    const s = await getSettings();
    setSettings(s);
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const updateSetting = async (key: keyof AppSettings, value: any) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    await saveSettings({ [key]: value });
  };

  const handleExportData = async () => {
    try {
      const data = await exportAllData();
      Alert.alert(
        'Data Exported',
        `Your data has been exported (${(data.length / 1024).toFixed(1)} KB). In a full app, this would be saved as a file or shared.`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to export data.');
    }
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all your entries, settings, and chat history. This cannot be undone!',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Everything',
          style: 'destructive',
          onPress: async () => {
            await clearAllData();
            await loadSettings();
            Alert.alert('Done', 'All data has been cleared.');
          },
        },
      ]
    );
  };

  const handleLoadSampleData = () => {
    Alert.alert(
      'Load Sample Data',
      'This will add 7 days of sample entries for testing purposes.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Load',
          onPress: async () => {
            await insertSampleData();
            Alert.alert('Done', 'Sample data loaded! Check the Home screen.');
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0a0a1a', '#0d1127', '#0a0a1a']} style={StyleSheet.absoluteFill} />
      
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>⚙️ Settings</Text>

        {/* Profile */}
        <GlassCard style={styles.section}>
          <Text style={styles.sectionTitle}>👤 Profile</Text>
          <GlassInput
            label="Your Name"
            placeholder="Enter your name"
            value={settings.userName}
            onChangeText={(val) => updateSetting('userName', val)}
          />
        </GlassCard>

        {/* Currency */}
        <GlassCard style={styles.section}>
          <Text style={styles.sectionTitle}>💱 Currency</Text>
          <View style={styles.optionGrid}>
            {CURRENCIES.map(currency => (
              <TouchableOpacity
                key={currency.value}
                style={[styles.optionChip, settings.currency === currency.value && styles.optionChipActive]}
                onPress={() => {
                  updateSetting('currency', currency.value);
                  updateSetting('currencySymbol', currency.symbol);
                }}
              >
                <Text style={[styles.optionText, settings.currency === currency.value && styles.optionTextActive]}>
                  {currency.symbol} {currency.value}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </GlassCard>

        {/* Theme */}
        <GlassCard style={styles.section}>
          <Text style={styles.sectionTitle}>🎨 Appearance</Text>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Dark Mode</Text>
            <Switch
              value={settings.theme === 'dark'}
              onValueChange={(val) => updateSetting('theme', val ? 'dark' : 'light')}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>

          <Text style={styles.fieldLabel}>Accent Color</Text>
          <View style={styles.colorGrid}>
            {ACCENT_COLORS.map(color => (
              <TouchableOpacity
                key={color.value}
                style={[
                  styles.colorDot,
                  { backgroundColor: color.value },
                  settings.accentColor === color.value && styles.colorDotActive,
                ]}
                onPress={() => updateSetting('accentColor', color.value)}
              />
            ))}
          </View>
        </GlassCard>

        {/* Security */}
        <GlassCard style={styles.section}>
          <Text style={styles.sectionTitle}>🔒 Security</Text>
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>App Lock (PIN)</Text>
            <Switch
              value={settings.appLockEnabled}
              onValueChange={(val) => updateSetting('appLockEnabled', val)}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>
          {settings.appLockEnabled && (
            <GlassInput
              label="PIN Code"
              placeholder="Enter 4-digit PIN"
              value={settings.appLockPIN}
              onChangeText={(val) => updateSetting('appLockPIN', val)}
              keyboardType="numeric"
              maxLength={4}
              secureTextEntry
            />
          )}
        </GlassCard>

        {/* AI Settings */}
        <GlassCard style={styles.section}>
          <Text style={styles.sectionTitle}>🤖 AI Settings</Text>
          
          <View style={styles.settingRow}>
            <Text style={styles.settingLabel}>Enable AI</Text>
            <Switch
              value={settings.aiEnabled}
              onValueChange={(val) => updateSetting('aiEnabled', val)}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#fff"
            />
          </View>

          {settings.aiEnabled && (
            <>
              <Text style={styles.fieldLabel}>AI Provider</Text>
              <View style={styles.optionGrid}>
                {[
                  { label: '🔌 Offline', value: 'offline' },
                  { label: '🌐 OpenAI', value: 'openai' },
                  { label: '🔗 Compatible', value: 'compatible' },
                ].map(provider => (
                  <TouchableOpacity
                    key={provider.value}
                    style={[styles.optionChip, settings.aiProvider === provider.value && styles.optionChipActive]}
                    onPress={() => updateSetting('aiProvider', provider.value as any)}
                  >
                    <Text style={[styles.optionText, settings.aiProvider === provider.value && styles.optionTextActive]}>
                      {provider.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {settings.aiProvider !== 'offline' && (
                <GlassInput
                  label="Backend API URL"
                  placeholder="http://localhost:3001"
                  value={settings.backendUrl}
                  onChangeText={(val) => updateSetting('backendUrl', val)}
                  autoCapitalize="none"
                />
              )}
            </>
          )}
        </GlassCard>

        {/* Data Management */}
        <GlassCard style={styles.section}>
          <Text style={styles.sectionTitle}>💾 Data</Text>
          
          <TouchableOpacity style={styles.actionButton} onPress={handleExportData}>
            <Text style={styles.actionButtonText}>📤 Export All Data (JSON)</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.actionButton} onPress={handleLoadSampleData}>
            <Text style={styles.actionButtonText}>📦 Load Sample Data</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.actionButton, styles.dangerButton]} onPress={handleClearData}>
            <Text style={[styles.actionButtonText, styles.dangerText]}>🗑️ Clear All Data</Text>
          </TouchableOpacity>
        </GlassCard>

        {/* About */}
        <GlassCard style={styles.section}>
          <Text style={styles.sectionTitle}>ℹ️ About</Text>
          <Text style={styles.aboutText}>Kaaze Pulse v1.0.0</Text>
          <Text style={styles.aboutText}>Track your life. Improve every day.</Text>
          <Text style={[styles.aboutText, { marginTop: spacing.md }]}>
            Built with React Native + Expo
          </Text>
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
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    marginBottom: spacing.md,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  settingLabel: {
    color: colors.textSecondary,
    fontSize: fontSize.md,
  },
  fieldLabel: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  optionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  optionChip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBackground,
  },
  optionChipActive: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(0, 212, 255, 0.15)',
  },
  optionText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
  },
  optionTextActive: {
    color: colors.primary,
    fontWeight: fontWeight.semibold,
  },
  colorGrid: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  colorDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorDotActive: {
    borderColor: '#fff',
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 4,
  },
  actionButton: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.sm,
  },
  actionButtonText: {
    color: colors.textSecondary,
    fontSize: fontSize.md,
  },
  dangerButton: {
    borderColor: 'rgba(239, 68, 68, 0.3)',
    backgroundColor: 'rgba(239, 68, 68, 0.05)',
  },
  dangerText: {
    color: colors.error,
  },
  aboutText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
});

export default SettingsScreen;
