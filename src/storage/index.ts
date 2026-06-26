// ===== Kaaze Pulse Local Storage Layer =====
// Uses AsyncStorage for persistent local data

import AsyncStorage from '@react-native-async-storage/async-storage';
import { DailyEntry, AppSettings, ChatMessage } from '../types';
import { generateId, getTodayDate } from '../utils/helpers';

// Storage keys
const KEYS = {
  ENTRIES: 'kaaze_entries',
  SETTINGS: 'kaaze_settings',
  CHAT_HISTORY: 'kaaze_chat_history',
  DRAFT_ENTRY: 'kaaze_draft_entry',
};

// Default settings
export const DEFAULT_SETTINGS: AppSettings = {
  userName: '',
  currency: 'INR',
  currencySymbol: '₹',
  theme: 'dark',
  appLockEnabled: false,
  appLockPIN: '',
  aiEnabled: true,
  aiProvider: 'offline',
  backendUrl: 'http://localhost:3001',
  accentColor: '#00d4ff',
};

// ===== Daily Entries =====

/**
 * Get all daily entries
 */
export const getAllEntries = async (): Promise<DailyEntry[]> => {
  try {
    const data = await AsyncStorage.getItem(KEYS.ENTRIES);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting entries:', error);
    return [];
  }
};

/**
 * Get entry by date
 */
export const getEntryByDate = async (date: string): Promise<DailyEntry | null> => {
  try {
    const entries = await getAllEntries();
    return entries.find(e => e.date === date) || null;
  } catch (error) {
    console.error('Error getting entry by date:', error);
    return null;
  }
};

/**
 * Get entry by ID
 */
export const getEntryById = async (id: string): Promise<DailyEntry | null> => {
  try {
    const entries = await getAllEntries();
    return entries.find(e => e.id === id) || null;
  } catch (error) {
    console.error('Error getting entry by id:', error);
    return null;
  }
};

/**
 * Save or update a daily entry
 */
export const saveEntry = async (entry: Partial<DailyEntry>): Promise<DailyEntry> => {
  try {
    const entries = await getAllEntries();
    const now = new Date().toISOString();
    
    if (entry.id) {
      // Update existing entry
      const index = entries.findIndex(e => e.id === entry.id);
      if (index !== -1) {
        entries[index] = { ...entries[index], ...entry, updatedAt: now };
        await AsyncStorage.setItem(KEYS.ENTRIES, JSON.stringify(entries));
        return entries[index];
      }
    }
    
    // Create new entry
    const newEntry: DailyEntry = {
      id: generateId(),
      date: entry.date || getTodayDate(),
      whatIDid: entry.whatIDid || '',
      whatHappened: entry.whatHappened || '',
      earnings: entry.earnings || 0,
      expenses: entry.expenses || 0,
      profit: (entry.earnings || 0) - (entry.expenses || 0),
      earningSource: entry.earningSource || 'Other',
      sleepTime: entry.sleepTime || '',
      wakeTime: entry.wakeTime || '',
      totalSleepDuration: entry.totalSleepDuration || 0,
      mood: entry.mood || 'Normal',
      food: entry.food || '',
      exerciseTime: entry.exerciseTime || 0,
      gamingTime: entry.gamingTime || 0,
      screenTime: entry.screenTime || 0,
      importantMemories: entry.importantMemories || '',
      mistakes: entry.mistakes || '',
      thingsLearned: entry.thingsLearned || '',
      tomorrowPlan: entry.tomorrowPlan || '',
      dailyGoalCompleted: entry.dailyGoalCompleted || false,
      productivityRating: entry.productivityRating || 5,
      customNotes: entry.customNotes || '',
      customFields: entry.customFields || [],
      createdAt: now,
      updatedAt: now,
    };
    
    entries.push(newEntry);
    await AsyncStorage.setItem(KEYS.ENTRIES, JSON.stringify(entries));
    return newEntry;
  } catch (error) {
    console.error('Error saving entry:', error);
    throw error;
  }
};

/**
 * Delete a daily entry
 */
export const deleteEntry = async (id: string): Promise<void> => {
  try {
    const entries = await getAllEntries();
    const filtered = entries.filter(e => e.id !== id);
    await AsyncStorage.setItem(KEYS.ENTRIES, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error deleting entry:', error);
    throw error;
  }
};

/**
 * Get entries by date range
 */
export const getEntriesByDateRange = async (startDate: string, endDate: string): Promise<DailyEntry[]> => {
  try {
    const entries = await getAllEntries();
    return entries.filter(e => e.date >= startDate && e.date <= endDate);
  } catch (error) {
    console.error('Error getting entries by range:', error);
    return [];
  }
};

/**
 * Get entries for current week
 */
export const getWeekEntries = async (): Promise<DailyEntry[]> => {
  const today = new Date();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay());
  const startDate = startOfWeek.toISOString().split('T')[0];
  const endDate = getTodayDate();
  return getEntriesByDateRange(startDate, endDate);
};

/**
 * Get entries for current month
 */
export const getMonthEntries = async (): Promise<DailyEntry[]> => {
  const today = new Date();
  const startDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`;
  const endDate = getTodayDate();
  return getEntriesByDateRange(startDate, endDate);
};

// ===== Settings =====

/**
 * Get app settings
 */
export const getSettings = async (): Promise<AppSettings> => {
  try {
    const data = await AsyncStorage.getItem(KEYS.SETTINGS);
    return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
  } catch (error) {
    console.error('Error getting settings:', error);
    return DEFAULT_SETTINGS;
  }
};

/**
 * Save app settings
 */
export const saveSettings = async (settings: Partial<AppSettings>): Promise<void> => {
  try {
    const current = await getSettings();
    const updated = { ...current, ...settings };
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(updated));
  } catch (error) {
    console.error('Error saving settings:', error);
    throw error;
  }
};

// ===== Chat History =====

/**
 * Get chat history
 */
export const getChatHistory = async (): Promise<ChatMessage[]> => {
  try {
    const data = await AsyncStorage.getItem(KEYS.CHAT_HISTORY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting chat history:', error);
    return [];
  }
};

/**
 * Save chat message
 */
export const saveChatMessage = async (message: ChatMessage): Promise<void> => {
  try {
    const history = await getChatHistory();
    history.push(message);
    // Keep last 200 messages
    const trimmed = history.slice(-200);
    await AsyncStorage.setItem(KEYS.CHAT_HISTORY, JSON.stringify(trimmed));
  } catch (error) {
    console.error('Error saving chat message:', error);
  }
};

/**
 * Clear chat history
 */
export const clearChatHistory = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(KEYS.CHAT_HISTORY);
  } catch (error) {
    console.error('Error clearing chat history:', error);
  }
};

// ===== Draft Entry =====

/**
 * Save draft entry (auto-save)
 */
export const saveDraft = async (draft: Partial<DailyEntry>): Promise<void> => {
  try {
    await AsyncStorage.setItem(KEYS.DRAFT_ENTRY, JSON.stringify(draft));
  } catch (error) {
    console.error('Error saving draft:', error);
  }
};

/**
 * Get draft entry
 */
export const getDraft = async (): Promise<Partial<DailyEntry> | null> => {
  try {
    const data = await AsyncStorage.getItem(KEYS.DRAFT_ENTRY);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error getting draft:', error);
    return null;
  }
};

/**
 * Clear draft entry
 */
export const clearDraft = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(KEYS.DRAFT_ENTRY);
  } catch (error) {
    console.error('Error clearing draft:', error);
  }
};

// ===== Data Export/Import =====

/**
 * Export all data as JSON
 */
export const exportAllData = async (): Promise<string> => {
  try {
    const entries = await getAllEntries();
    const settings = await getSettings();
    const chatHistory = await getChatHistory();
    
    const exportData = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      entries,
      settings,
      chatHistory,
    };
    
    return JSON.stringify(exportData, null, 2);
  } catch (error) {
    console.error('Error exporting data:', error);
    throw error;
  }
};

/**
 * Import data from JSON
 */
export const importData = async (jsonStr: string): Promise<void> => {
  try {
    const data = JSON.parse(jsonStr);
    
    if (data.entries) {
      await AsyncStorage.setItem(KEYS.ENTRIES, JSON.stringify(data.entries));
    }
    if (data.settings) {
      await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(data.settings));
    }
    if (data.chatHistory) {
      await AsyncStorage.setItem(KEYS.CHAT_HISTORY, JSON.stringify(data.chatHistory));
    }
  } catch (error) {
    console.error('Error importing data:', error);
    throw error;
  }
};

/**
 * Clear all data
 */
export const clearAllData = async (): Promise<void> => {
  try {
    await AsyncStorage.multiRemove([
      KEYS.ENTRIES,
      KEYS.SETTINGS,
      KEYS.CHAT_HISTORY,
      KEYS.DRAFT_ENTRY,
    ]);
  } catch (error) {
    console.error('Error clearing all data:', error);
    throw error;
  }
};

// ===== Sample Data =====

/**
 * Insert sample dummy data for testing
 */
export const insertSampleData = async (): Promise<void> => {
  const today = new Date();
  const sampleEntries: Partial<DailyEntry>[] = [];
  
  const moods: Array<DailyEntry['mood']> = ['Happy', 'Motivated', 'Normal', 'Tired', 'Stressed', 'Happy', 'Motivated'];
  const sources: Array<DailyEntry['earningSource']> = ['Freelancing', 'Editing', 'Online Store', 'Gaming', 'Business', 'Freelancing', 'Editing'];
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    sampleEntries.push({
      date: dateStr,
      whatIDid: `Worked on projects and learning day ${7 - i}`,
      whatHappened: `A productive day with some challenges`,
      earnings: Math.floor(Math.random() * 2000) + 500,
      expenses: Math.floor(Math.random() * 500) + 100,
      earningSource: sources[i],
      sleepTime: `${22 + Math.floor(Math.random() * 3)}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`,
      wakeTime: `${6 + Math.floor(Math.random() * 3)}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`,
      totalSleepDuration: 6 + Math.random() * 3,
      mood: moods[i],
      food: 'Breakfast, lunch, dinner',
      exerciseTime: Math.floor(Math.random() * 60),
      gamingTime: Math.floor(Math.random() * 120),
      screenTime: Math.floor(Math.random() * 300) + 60,
      importantMemories: 'Learned something new today',
      mistakes: i % 3 === 0 ? 'Procrastinated a bit' : '',
      thingsLearned: 'New coding concept',
      tomorrowPlan: 'Continue working on projects',
      dailyGoalCompleted: Math.random() > 0.3,
      productivityRating: Math.floor(Math.random() * 4) + 6,
      customNotes: '',
      customFields: [],
    });
  }
  
  for (const entry of sampleEntries) {
    entry.profit = (entry.earnings || 0) - (entry.expenses || 0);
    await saveEntry(entry);
  }
};
