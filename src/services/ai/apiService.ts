// ===== Kaaze Pulse AI API Service =====
// Handles communication with the backend AI API

import { DailyEntry, AIExtractedEntry, AppSettings } from '../../types';
import { getSettings } from '../../storage';

/**
 * Get the backend base URL from settings
 */
const getBaseUrl = async (): Promise<string> => {
  const settings = await getSettings();
  return settings.backendUrl || 'http://localhost:3001';
};

/**
 * Make API request to backend
 */
const apiRequest = async (endpoint: string, body: any): Promise<any> => {
  const baseUrl = await getBaseUrl();
  
  try {
    const response = await fetch(`${baseUrl}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
    
    if (!response.ok) {
      throw new Error(`API request failed: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error(`API Error (${endpoint}):`, error);
    throw error;
  }
};

/**
 * Send chat message to AI
 */
export const sendChatMessage = async (
  message: string,
  context?: { entries?: DailyEntry[]; mode?: string }
): Promise<string> => {
  try {
    const response = await apiRequest('/api/ai/chat', {
      message,
      context,
    });
    return response.reply || 'Sorry, I could not process your request.';
  } catch (error) {
    throw new Error('Failed to connect to AI service. Using offline mode.');
  }
};

/**
 * Extract daily entry from natural language
 */
export const extractEntryFromText = async (text: string): Promise<AIExtractedEntry> => {
  try {
    const response = await apiRequest('/api/ai/extract-entry', { text });
    return response.entry;
  } catch (error) {
    throw new Error('Failed to extract entry. Please fill in manually.');
  }
};

/**
 * Get AI daily reflection
 */
export const getAIReflection = async (entry: DailyEntry, previousEntries?: DailyEntry[]): Promise<string> => {
  try {
    const response = await apiRequest('/api/ai/reflection', {
      entry,
      previousEntries: previousEntries?.slice(-7),
    });
    return response.reflection;
  } catch (error) {
    throw new Error('Failed to get AI reflection.');
  }
};

/**
 * Get AI weekly summary
 */
export const getAIWeeklySummary = async (entries: DailyEntry[]): Promise<string> => {
  try {
    const response = await apiRequest('/api/ai/weekly-summary', { entries });
    return response.summary;
  } catch (error) {
    throw new Error('Failed to get weekly summary.');
  }
};

/**
 * Get AI monthly summary
 */
export const getAIMonthlySummary = async (entries: DailyEntry[]): Promise<string> => {
  try {
    const response = await apiRequest('/api/ai/monthly-summary', { entries });
    return response.summary;
  } catch (error) {
    throw new Error('Failed to get monthly summary.');
  }
};

/**
 * Get AI earnings analysis
 */
export const getAIEarningsAnalysis = async (entries: DailyEntry[]): Promise<string> => {
  try {
    const response = await apiRequest('/api/ai/analyze-earnings', { entries });
    return response.analysis;
  } catch (error) {
    throw new Error('Failed to get earnings analysis.');
  }
};

/**
 * Get AI sleep analysis
 */
export const getAISleepAnalysis = async (entries: DailyEntry[]): Promise<string> => {
  try {
    const response = await apiRequest('/api/ai/analyze-sleep', { entries });
    return response.analysis;
  } catch (error) {
    throw new Error('Failed to get sleep analysis.');
  }
};

/**
 * Check if AI API is available
 */
export const checkAPIHealth = async (): Promise<boolean> => {
  try {
    const baseUrl = await getBaseUrl();
    const response = await fetch(`${baseUrl}/health`, { method: 'GET' });
    return response.ok;
  } catch {
    return false;
  }
};
