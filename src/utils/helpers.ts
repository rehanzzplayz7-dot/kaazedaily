// ===== Kaaze Pulse Helper Utilities =====

import { Mood } from '../types';

/**
 * Generate a unique ID
 */
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

/**
 * Get today's date in YYYY-MM-DD format
 */
export const getTodayDate = (): string => {
  const now = new Date();
  return now.toISOString().split('T')[0];
};

/**
 * Format date for display
 */
export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

/**
 * Format short date
 */
export const formatShortDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
};

/**
 * Calculate sleep duration between sleep time and wake time
 * Both in HH:MM format
 */
export const calculateSleepDuration = (sleepTime: string, wakeTime: string): number => {
  if (!sleepTime || !wakeTime) return 0;
  
  const [sleepH, sleepM] = sleepTime.split(':').map(Number);
  const [wakeH, wakeM] = wakeTime.split(':').map(Number);
  
  let sleepMinutes = sleepH * 60 + sleepM;
  let wakeMinutes = wakeH * 60 + wakeM;
  
  // If wake time is before sleep time, add 24 hours to wake time
  if (wakeMinutes <= sleepMinutes) {
    wakeMinutes += 24 * 60;
  }
  
  const durationMinutes = wakeMinutes - sleepMinutes;
  return Math.round((durationMinutes / 60) * 10) / 10; // Round to 1 decimal
};

/**
 * Format number as currency
 */
export const formatCurrency = (amount: number, symbol: string = '₹'): string => {
  return `${symbol}${amount.toLocaleString('en-IN')}`;
};

/**
 * Format minutes to hours and minutes display
 */
export const formatMinutes = (minutes: number): string => {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
};

/**
 * Get mood emoji
 */
export const getMoodEmoji = (mood: Mood): string => {
  const moodEmojis: Record<Mood, string> = {
    Happy: '😊',
    Normal: '😐',
    Sad: '😢',
    Angry: '😠',
    Tired: '😴',
    Motivated: '🔥',
    Stressed: '😰',
  };
  return moodEmojis[mood] || '😐';
};

/**
 * Get mood color from theme
 */
export const getMoodColor = (mood: Mood): string => {
  const moodColors: Record<Mood, string> = {
    Happy: '#10b981',
    Normal: '#3b82f6',
    Sad: '#6366f1',
    Angry: '#ef4444',
    Tired: '#f59e0b',
    Motivated: '#00d4ff',
    Stressed: '#ec4899',
  };
  return moodColors[mood] || '#3b82f6';
};

/**
 * Calculate streak from entries
 */
export const calculateStreak = (dates: string[]): { current: number; longest: number } => {
  if (dates.length === 0) return { current: 0, longest: 0 };
  
  const sortedDates = [...dates].sort().reverse();
  const today = getTodayDate();
  
  let current = 0;
  let longest = 0;
  let tempStreak = 0;
  
  // Check if today or yesterday has an entry for current streak
  const todayHasEntry = sortedDates.includes(today);
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];
  const yesterdayHasEntry = sortedDates.includes(yesterdayStr);
  
  if (!todayHasEntry && !yesterdayHasEntry) {
    current = 0;
  } else {
    // Count consecutive days
    const startDate = todayHasEntry ? today : yesterdayStr;
    let checkDate = new Date(startDate);
    
    for (const dateStr of sortedDates) {
      const checkStr = checkDate.toISOString().split('T')[0];
      if (dateStr === checkStr) {
        current++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else if (dateStr < checkStr) {
        break;
      }
    }
  }
  
  // Calculate longest streak
  for (let i = 0; i < sortedDates.length; i++) {
    if (i === 0) {
      tempStreak = 1;
    } else {
      const prev = new Date(sortedDates[i - 1]);
      const curr = new Date(sortedDates[i]);
      const diffDays = Math.round((prev.getTime() - curr.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        tempStreak++;
      } else {
        tempStreak = 1;
      }
    }
    longest = Math.max(longest, tempStreak);
  }
  
  return { current, longest };
};

/**
 * Get days in month
 */
export const getDaysInMonth = (year: number, month: number): number => {
  return new Date(year, month + 1, 0).getDate();
};

/**
 * Get first day of month (0 = Sunday, 6 = Saturday)
 */
export const getFirstDayOfMonth = (year: number, month: number): number => {
  return new Date(year, month, 1).getDay();
};

/**
 * Validate time format HH:MM
 */
export const isValidTime = (time: string): boolean => {
  const regex = /^([01]?\d|2[0-3]):([0-5]\d)$/;
  return regex.test(time);
};

/**
 * Get week number of year
 */
export const getWeekNumber = (dateStr: string): number => {
  const date = new Date(dateStr);
  const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
  const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
  return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
};
