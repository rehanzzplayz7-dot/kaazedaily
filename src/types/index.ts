// ===== Kaaze Pulse Type Definitions =====

// Mood options
export type Mood = 'Happy' | 'Normal' | 'Sad' | 'Angry' | 'Tired' | 'Motivated' | 'Stressed';

// Earning source options
export type EarningSource = 'Freelancing' | 'Editing' | 'Online Store' | 'Gaming' | 'Business' | 'Other';

// Daily entry structure
export interface DailyEntry {
  id: string;
  date: string; // YYYY-MM-DD
  whatIDid: string;
  whatHappened: string;
  earnings: number;
  expenses: number;
  profit: number;
  earningSource: EarningSource;
  sleepTime: string; // HH:MM format
  wakeTime: string; // HH:MM format
  totalSleepDuration: number; // in hours
  mood: Mood;
  food: string;
  exerciseTime: number; // in minutes
  gamingTime: number; // in minutes
  screenTime: number; // in minutes
  importantMemories: string;
  mistakes: string;
  thingsLearned: string;
  tomorrowPlan: string;
  dailyGoalCompleted: boolean;
  productivityRating: number; // 1-10
  customNotes: string;
  customFields: CustomField[];
  createdAt: string;
  updatedAt: string;
}

// Custom field added by user
export interface CustomField {
  id: string;
  label: string;
  value: string;
  type: 'text' | 'number' | 'boolean';
}

// AI Chat message
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isLoading?: boolean;
}

// AI Mode options
export type AIMode = 
  | 'Add Entry with AI'
  | 'Daily Reflection'
  | 'Earnings Analysis'
  | 'Sleep Advice'
  | 'Weekly Summary'
  | 'Monthly Summary'
  | 'Ask Anything About My Data'
  | 'Convert Rough Text to Clean Diary'
  | 'Suggest Tomorrow Plan';

// App settings
export interface AppSettings {
  userName: string;
  currency: string;
  currencySymbol: string;
  theme: 'dark' | 'light';
  appLockEnabled: boolean;
  appLockPIN: string;
  aiEnabled: boolean;
  aiProvider: 'openai' | 'compatible' | 'offline';
  backendUrl: string;
  accentColor: string;
}

// Stats summary
export interface StatsSummary {
  totalEarnings: number;
  totalExpenses: number;
  totalProfit: number;
  bestEarningDay: { date: string; amount: number };
  averageDailyEarning: number;
  averageSleepTime: number;
  mostCommonMood: Mood;
  daysTracked: number;
  currentStreak: number;
  longestStreak: number;
  mostProductiveDay: { date: string; rating: number };
  averageProductivity: number;
  totalGamingTime: number;
  totalExerciseTime: number;
}

// Sleep analysis
export interface SleepAnalysis {
  averageSleep: number;
  bestSleepDay: { date: string; hours: number };
  worstSleepDay: { date: string; hours: number };
  sleepHistory: { date: string; hours: number }[];
}

// Earnings analysis
export interface EarningsAnalysis {
  weeklyTotal: number;
  monthlyTotal: number;
  allTimeTotal: number;
  totalExpenses: number;
  totalProfit: number;
  bestDay: { date: string; amount: number };
  averageDaily: number;
  sourceBreakdown: { source: EarningSource; total: number }[];
  history: { date: string; earnings: number; expenses: number; profit: number }[];
}

// Navigation param types
export type RootTabParamList = {
  Home: undefined;
  Entry: { date?: string; entryId?: string } | undefined;
  Earnings: undefined;
  Sleep: undefined;
  Calendar: undefined;
  Stats: undefined;
  AI: undefined;
  Settings: undefined;
};

// AI extraction response from backend
export interface AIExtractedEntry {
  date: string;
  whatIDid: string;
  whatHappened: string;
  earnings: number;
  expenses: number;
  profit: number;
  earningSource: string;
  sleepTime: string;
  wakeTime: string;
  totalSleepDuration: string;
  mood: string;
  food: string;
  exerciseTime: string;
  gamingTime: string;
  screenTime: string;
  importantMemories: string;
  mistakes: string;
  thingsLearned: string;
  tomorrowPlan: string;
  dailyGoalCompleted: boolean;
  productivityRating: number;
  customNotes: string;
}
