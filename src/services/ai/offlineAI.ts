// ===== Kaaze Pulse Offline Rule-Based AI =====
// Provides AI reflections without needing an API key

import { DailyEntry } from '../../types';
import { formatCurrency, formatMinutes } from '../../utils/helpers';

/**
 * Generate offline AI reflection based on today's entry
 */
export const generateOfflineReflection = (
  entry: DailyEntry,
  yesterdayEntry?: DailyEntry | null,
  currencySymbol: string = '₹'
): string => {
  const reflections: string[] = [];
  
  // Sleep analysis
  if (entry.totalSleepDuration > 0) {
    if (entry.totalSleepDuration < 6) {
      reflections.push('😴 Your sleep was low today. Try to get at least 7 hours of sleep for better productivity.');
    } else if (entry.totalSleepDuration >= 7 && entry.totalSleepDuration <= 9) {
      reflections.push('✅ Your sleep was good today! Keep maintaining this healthy sleep schedule.');
    } else if (entry.totalSleepDuration > 10) {
      reflections.push('⚠️ You slept more than usual today. While rest is important, oversleeping might affect your routine.');
    }
  }
  
  // Earnings comparison with yesterday
  if (yesterdayEntry) {
    if (entry.earnings > yesterdayEntry.earnings) {
      reflections.push(`📈 You earned more than yesterday! (${formatCurrency(entry.earnings, currencySymbol)} vs ${formatCurrency(yesterdayEntry.earnings, currencySymbol)})`);
    } else if (entry.earnings < yesterdayEntry.earnings && yesterdayEntry.earnings > 0) {
      reflections.push(`📉 You earned less than yesterday. Keep pushing!`);
    }
  }
  
  // Expenses vs earnings
  if (entry.expenses > entry.earnings && entry.earnings > 0) {
    reflections.push('💸 You spent more than you earned today. Consider reviewing your expenses.');
  }
  
  // Profit analysis
  if (entry.profit > 1000) {
    reflections.push(`💰 Great profit today! ${formatCurrency(entry.profit, currencySymbol)} earned after expenses.`);
  }
  
  // Productivity
  if (entry.productivityRating >= 8) {
    reflections.push('🚀 Good productivity today! You rated yourself high. Keep up the momentum!');
  } else if (entry.productivityRating <= 3) {
    reflections.push('💪 Productivity was low today. Tomorrow is a fresh start. Set small achievable goals.');
  }
  
  // Gaming time
  if (entry.gamingTime > 180) {
    reflections.push(`🎮 Gaming time was high today (${formatMinutes(entry.gamingTime)}). Consider balancing with other activities.`);
  }
  
  // Exercise
  if (entry.exerciseTime > 0) {
    reflections.push(`🏃 Good job exercising for ${formatMinutes(entry.exerciseTime)} today!`);
  } else {
    reflections.push('🏃 No exercise logged today. Even a short walk can boost your mood and energy.');
  }
  
  // Mood-based reflection
  switch (entry.mood) {
    case 'Sad':
      reflections.push('💙 It seems like today was tough. Remember, it\'s okay to have down days. Tomorrow brings new opportunities.');
      break;
    case 'Stressed':
      reflections.push('🧘 You seem stressed today. Try to take some time to relax. Deep breathing and short breaks can help.');
      break;
    case 'Motivated':
      reflections.push('🔥 You\'re feeling motivated! Channel this energy into your most important tasks.');
      break;
    case 'Happy':
      reflections.push('😊 Great mood today! Happiness fuels productivity. Enjoy the moment!');
      break;
    case 'Angry':
      reflections.push('🌊 Feeling angry can drain energy. Try to identify what triggered it and find a healthy outlet.');
      break;
  }
  
  // Daily goal
  if (entry.dailyGoalCompleted) {
    reflections.push('🎯 You completed your daily goal! Consistency builds success.');
  }
  
  // Screen time
  if (entry.screenTime > 480) {
    reflections.push(`📱 Screen time was quite high today (${formatMinutes(entry.screenTime)}). Consider some offline activities.`);
  }
  
  if (reflections.length === 0) {
    reflections.push('📝 Entry recorded! Keep tracking your days consistently.');
  }
  
  return reflections.join('\n\n');
};

/**
 * Generate offline weekly summary
 */
export const generateOfflineWeeklySummary = (
  entries: DailyEntry[],
  currencySymbol: string = '₹'
): string => {
  if (entries.length === 0) {
    return 'No entries found for this week. Start tracking to see your weekly summary!';
  }
  
  const totalEarnings = entries.reduce((sum, e) => sum + e.earnings, 0);
  const totalExpenses = entries.reduce((sum, e) => sum + e.expenses, 0);
  const totalProfit = totalEarnings - totalExpenses;
  const avgSleep = entries.reduce((sum, e) => sum + e.totalSleepDuration, 0) / entries.length;
  const avgProductivity = entries.reduce((sum, e) => sum + e.productivityRating, 0) / entries.length;
  const goalsCompleted = entries.filter(e => e.dailyGoalCompleted).length;
  
  const moodCounts: Record<string, number> = {};
  entries.forEach(e => {
    moodCounts[e.mood] = (moodCounts[e.mood] || 0) + 1;
  });
  const topMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Normal';
  
  let summary = `📊 **Weekly Summary** (${entries.length} days tracked)\n\n`;
  summary += `💰 **Earnings:** ${formatCurrency(totalEarnings, currencySymbol)}\n`;
  summary += `💸 **Expenses:** ${formatCurrency(totalExpenses, currencySymbol)}\n`;
  summary += `📈 **Profit:** ${formatCurrency(totalProfit, currencySymbol)}\n\n`;
  summary += `😴 **Avg Sleep:** ${avgSleep.toFixed(1)} hours\n`;
  summary += `⚡ **Avg Productivity:** ${avgProductivity.toFixed(1)}/10\n`;
  summary += `🎯 **Goals Completed:** ${goalsCompleted}/${entries.length} days\n`;
  summary += `😊 **Most Common Mood:** ${topMood}\n\n`;
  
  // Insights
  if (avgSleep < 6) {
    summary += '⚠️ Your average sleep this week was low. Prioritize rest.\n';
  }
  if (avgProductivity >= 7) {
    summary += '🚀 Great productivity week! Keep the momentum going.\n';
  }
  if (totalProfit > 0) {
    summary += `✅ Positive profit this week! You saved ${formatCurrency(totalProfit, currencySymbol)}.\n`;
  }
  
  return summary;
};

/**
 * Generate offline monthly summary
 */
export const generateOfflineMonthlySummary = (
  entries: DailyEntry[],
  currencySymbol: string = '₹'
): string => {
  if (entries.length === 0) {
    return 'No entries found for this month. Start tracking to see your monthly summary!';
  }
  
  const totalEarnings = entries.reduce((sum, e) => sum + e.earnings, 0);
  const totalExpenses = entries.reduce((sum, e) => sum + e.expenses, 0);
  const totalProfit = totalEarnings - totalExpenses;
  const avgSleep = entries.reduce((sum, e) => sum + e.totalSleepDuration, 0) / entries.length;
  const avgProductivity = entries.reduce((sum, e) => sum + e.productivityRating, 0) / entries.length;
  const bestDay = entries.reduce((best, e) => e.earnings > best.earnings ? e : best, entries[0]);
  const totalGaming = entries.reduce((sum, e) => sum + e.gamingTime, 0);
  const totalExercise = entries.reduce((sum, e) => sum + e.exerciseTime, 0);
  
  let summary = `📅 **Monthly Summary** (${entries.length} days tracked)\n\n`;
  summary += `💰 **Total Earnings:** ${formatCurrency(totalEarnings, currencySymbol)}\n`;
  summary += `💸 **Total Expenses:** ${formatCurrency(totalExpenses, currencySymbol)}\n`;
  summary += `📈 **Total Profit:** ${formatCurrency(totalProfit, currencySymbol)}\n`;
  summary += `🏆 **Best Earning Day:** ${bestDay.date} (${formatCurrency(bestDay.earnings, currencySymbol)})\n\n`;
  summary += `😴 **Avg Sleep:** ${avgSleep.toFixed(1)} hours/night\n`;
  summary += `⚡ **Avg Productivity:** ${avgProductivity.toFixed(1)}/10\n`;
  summary += `🎮 **Total Gaming:** ${formatMinutes(totalGaming)}\n`;
  summary += `🏃 **Total Exercise:** ${formatMinutes(totalExercise)}\n\n`;
  
  // Monthly insights
  const avgDailyEarning = totalEarnings / entries.length;
  summary += `📊 **Average Daily Earning:** ${formatCurrency(Math.round(avgDailyEarning), currencySymbol)}\n`;
  
  if (totalExercise > totalGaming) {
    summary += '💪 You exercised more than you gamed this month! Great balance.\n';
  } else if (totalGaming > totalExercise * 3) {
    summary += '🎮 Gaming time significantly exceeded exercise. Consider more physical activity.\n';
  }
  
  return summary;
};

/**
 * Generate sleep advice based on patterns
 */
export const generateSleepAdvice = (entries: DailyEntry[]): string => {
  if (entries.length === 0) return 'No sleep data available yet. Start tracking to get personalized advice!';
  
  const avgSleep = entries.reduce((sum, e) => sum + e.totalSleepDuration, 0) / entries.length;
  const lowSleepDays = entries.filter(e => e.totalSleepDuration < 6).length;
  const highSleepDays = entries.filter(e => e.totalSleepDuration > 10).length;
  
  let advice = `😴 **Sleep Analysis**\n\n`;
  advice += `Average sleep: ${avgSleep.toFixed(1)} hours\n`;
  advice += `Low sleep days (<6h): ${lowSleepDays}\n`;
  advice += `High sleep days (>10h): ${highSleepDays}\n\n`;
  
  if (avgSleep < 6) {
    advice += '⚠️ Your average sleep is below recommended. Try:\n';
    advice += '• Set a consistent bedtime\n';
    advice += '• Reduce screen time before bed\n';
    advice += '• Avoid caffeine after 4 PM\n';
  } else if (avgSleep >= 7 && avgSleep <= 9) {
    advice += '✅ Your sleep average is in the healthy range! Keep it up.\n';
  } else if (avgSleep > 9) {
    advice += '💡 You might be oversleeping. Consider:\n';
    advice += '• Setting an alarm at a consistent time\n';
    advice += '• Getting morning sunlight\n';
    advice += '• Regular exercise schedule\n';
  }
  
  return advice;
};

/**
 * Generate earnings analysis
 */
export const generateEarningsAnalysis = (
  entries: DailyEntry[],
  currencySymbol: string = '₹'
): string => {
  if (entries.length === 0) return 'No earnings data yet. Start tracking to see analysis!';
  
  const totalEarnings = entries.reduce((sum, e) => sum + e.earnings, 0);
  const totalExpenses = entries.reduce((sum, e) => sum + e.expenses, 0);
  const avgDaily = totalEarnings / entries.length;
  
  const sourceBreakdown: Record<string, number> = {};
  entries.forEach(e => {
    if (e.earnings > 0) {
      sourceBreakdown[e.earningSource] = (sourceBreakdown[e.earningSource] || 0) + e.earnings;
    }
  });
  
  let analysis = `💰 **Earnings Analysis**\n\n`;
  analysis += `Total Earned: ${formatCurrency(totalEarnings, currencySymbol)}\n`;
  analysis += `Total Expenses: ${formatCurrency(totalExpenses, currencySymbol)}\n`;
  analysis += `Net Profit: ${formatCurrency(totalEarnings - totalExpenses, currencySymbol)}\n`;
  analysis += `Avg Daily: ${formatCurrency(Math.round(avgDaily), currencySymbol)}\n\n`;
  
  if (Object.keys(sourceBreakdown).length > 0) {
    analysis += '**Source Breakdown:**\n';
    Object.entries(sourceBreakdown)
      .sort((a, b) => b[1] - a[1])
      .forEach(([source, total]) => {
        analysis += `• ${source}: ${formatCurrency(total, currencySymbol)}\n`;
      });
  }
  
  return analysis;
};

/**
 * Suggest tomorrow's plan based on patterns
 */
export const suggestTomorrowPlan = (entries: DailyEntry[]): string => {
  if (entries.length === 0) return 'Start tracking your days to get personalized suggestions!';
  
  const recent = entries.slice(-7);
  const avgProductivity = recent.reduce((sum, e) => sum + e.productivityRating, 0) / recent.length;
  const avgSleep = recent.reduce((sum, e) => sum + e.totalSleepDuration, 0) / recent.length;
  const lastEntry = entries[entries.length - 1];
  
  let plan = `📋 **Suggested Plan for Tomorrow**\n\n`;
  
  if (avgSleep < 7) {
    plan += '• 🌙 Try to sleep by 11 PM tonight\n';
  }
  
  if (avgProductivity < 6) {
    plan += '• 🎯 Set 3 small achievable goals\n';
    plan += '• ⏰ Start with the hardest task first\n';
  }
  
  if (lastEntry?.gamingTime > 120) {
    plan += '• 🎮 Limit gaming to 1 hour\n';
  }
  
  if (lastEntry?.exerciseTime === 0) {
    plan += '• 🏃 Do at least 15 minutes of exercise\n';
  }
  
  plan += '• 📝 Track your day in Kaaze Pulse\n';
  plan += '• 💪 Stay consistent with your habits\n';
  
  if (lastEntry?.mood === 'Stressed' || lastEntry?.mood === 'Sad') {
    plan += '• 🧘 Take time for self-care and relaxation\n';
  }
  
  return plan;
};
