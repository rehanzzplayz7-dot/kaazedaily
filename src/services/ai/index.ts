// ===== Kaaze Pulse AI Service - Main Entry Point =====
// Routes AI requests to either online API or offline fallback

import { DailyEntry, AIMode } from '../../types';
import { getSettings, getAllEntries, getWeekEntries, getMonthEntries } from '../../storage';
import * as OfflineAI from './offlineAI';
import * as APIService from './apiService';

/**
 * Get AI response based on provider settings
 * Falls back to offline mode if API is unavailable
 */
export const getAIResponse = async (
  message: string,
  mode: AIMode = 'Ask Anything About My Data'
): Promise<string> => {
  const settings = await getSettings();
  
  // If AI is disabled or provider is offline, use offline mode
  if (!settings.aiEnabled || settings.aiProvider === 'offline') {
    return handleOfflineMode(message, mode);
  }
  
  // Try online API
  try {
    const entries = await getAllEntries();
    const response = await APIService.sendChatMessage(message, {
      entries: entries.slice(-30), // Send last 30 entries for context
      mode,
    });
    return response;
  } catch (error) {
    // Fall back to offline mode
    console.log('API unavailable, falling back to offline mode');
    return handleOfflineMode(message, mode);
  }
};

/**
 * Handle AI request in offline mode using rule-based logic
 */
const handleOfflineMode = async (message: string, mode: AIMode): Promise<string> => {
  const entries = await getAllEntries();
  const settings = await getSettings();
  const currencySymbol = settings.currencySymbol;
  
  switch (mode) {
    case 'Daily Reflection': {
      const todayEntry = entries[entries.length - 1];
      const yesterdayEntry = entries.length > 1 ? entries[entries.length - 2] : null;
      if (todayEntry) {
        return OfflineAI.generateOfflineReflection(todayEntry, yesterdayEntry, currencySymbol);
      }
      return 'No entries found today. Add an entry first to get a reflection!';
    }
    
    case 'Weekly Summary': {
      const weekEntries = await getWeekEntries();
      return OfflineAI.generateOfflineWeeklySummary(weekEntries, currencySymbol);
    }
    
    case 'Monthly Summary': {
      const monthEntries = await getMonthEntries();
      return OfflineAI.generateOfflineMonthlySummary(monthEntries, currencySymbol);
    }
    
    case 'Sleep Advice': {
      return OfflineAI.generateSleepAdvice(entries.slice(-14));
    }
    
    case 'Earnings Analysis': {
      return OfflineAI.generateEarningsAnalysis(entries.slice(-30), currencySymbol);
    }
    
    case 'Suggest Tomorrow Plan': {
      return OfflineAI.suggestTomorrowPlan(entries.slice(-7));
    }
    
    case 'Add Entry with AI': {
      return '📝 **Offline Mode**\n\nAI entry extraction requires an API connection. Please fill in the entry form manually, or connect to the backend API for AI-powered entry creation.\n\nTip: You can describe your day naturally and the AI will extract structured data when connected.';
    }
    
    case 'Convert Rough Text to Clean Diary': {
      return '📖 **Offline Mode**\n\nDiary formatting requires an API connection. Your entry has been saved as-is. Connect to the backend for AI-powered text formatting.';
    }
    
    default: {
      // General fallback with basic insights
      if (entries.length === 0) {
        return 'Welcome to Kaaze AI! Start tracking your days to get personalized insights and reflections. I work best when you have a few days of data.';
      }
      
      const recent = entries.slice(-7);
      const avgProductivity = recent.reduce((sum, e) => sum + e.productivityRating, 0) / recent.length;
      
      let response = '🤖 **Kaaze AI (Offline Mode)**\n\n';
      response += `Based on your last ${recent.length} entries:\n\n`;
      response += `• Average productivity: ${avgProductivity.toFixed(1)}/10\n`;
      response += `• Days tracked: ${entries.length}\n\n`;
      response += 'For more detailed AI analysis, connect to the backend API in Settings.\n\n';
      response += 'Available offline features:\n';
      response += '• Daily Reflection\n';
      response += '• Weekly Summary\n';
      response += '• Monthly Summary\n';
      response += '• Sleep Advice\n';
      response += '• Earnings Analysis\n';
      response += '• Tomorrow Plan Suggestion\n';
      
      return response;
    }
  }
};

/**
 * Extract entry from text - requires API or returns null
 */
export const extractEntry = async (text: string): Promise<any | null> => {
  const settings = await getSettings();
  
  if (settings.aiProvider === 'offline') {
    return null; // Cannot extract in offline mode
  }
  
  try {
    return await APIService.extractEntryFromText(text);
  } catch {
    return null;
  }
};

export { OfflineAI, APIService };
