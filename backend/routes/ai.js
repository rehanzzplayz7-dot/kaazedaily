// ===== AI API Routes =====
const express = require('express');
const router = express.Router();
const { chatCompletion, isAvailable } = require('../services/aiProvider');
const {
  CHAT_PROMPT,
  EXTRACT_ENTRY_PROMPT,
  REFLECTION_PROMPT,
  WEEKLY_SUMMARY_PROMPT,
  MONTHLY_SUMMARY_PROMPT,
  EARNINGS_ANALYSIS_PROMPT,
  SLEEP_ANALYSIS_PROMPT,
} = require('../services/prompts');

// Middleware to check if AI is configured
const checkAI = (req, res, next) => {
  if (!isAvailable()) {
    return res.status(503).json({
      error: 'AI service not configured',
      message: 'Please set OPENAI_API_KEY in backend .env file.',
      offline: true,
    });
  }
  next();
};

// Input validation helper
const validateBody = (body, requiredFields) => {
  for (const field of requiredFields) {
    if (!body[field] && body[field] !== 0 && body[field] !== false) {
      return `Missing required field: ${field}`;
    }
  }
  return null;
};

/**
 * POST /api/ai/chat
 * General chat with AI assistant
 */
router.post('/chat', checkAI, async (req, res) => {
  try {
    const { message, context } = req.body;
    
    const error = validateBody(req.body, ['message']);
    if (error) return res.status(400).json({ error });
    
    let userContent = message;
    if (context?.entries && context.entries.length > 0) {
      const recentEntries = context.entries.slice(-5).map(e => 
        `Date: ${e.date}, Mood: ${e.mood}, Earnings: ${e.earnings}, Sleep: ${e.totalSleepDuration}h, Productivity: ${e.productivityRating}/10`
      ).join('\n');
      userContent += `\n\n[Recent entries for context:\n${recentEntries}]`;
    }
    if (context?.mode) {
      userContent += `\n[Current AI mode: ${context.mode}]`;
    }
    
    const reply = await chatCompletion(CHAT_PROMPT, userContent);
    res.json({ reply });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/ai/extract-entry
 * Extract structured entry data from natural language
 */
router.post('/extract-entry', checkAI, async (req, res) => {
  try {
    const { text } = req.body;
    
    const error = validateBody(req.body, ['text']);
    if (error) return res.status(400).json({ error });
    
    const today = new Date().toISOString().split('T')[0];
    const response = await chatCompletion(
      EXTRACT_ENTRY_PROMPT,
      `Today's date is ${today}. Extract entry from: "${text}"`,
      { temperature: 0.3 }
    );
    
    // Parse JSON response
    try {
      const entry = JSON.parse(response);
      res.json({ entry });
    } catch {
      // Try to extract JSON from response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const entry = JSON.parse(jsonMatch[0]);
        res.json({ entry });
      } else {
        res.status(500).json({ error: 'Failed to parse AI response as JSON' });
      }
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/ai/reflection
 * Generate daily reflection
 */
router.post('/reflection', checkAI, async (req, res) => {
  try {
    const { entry, previousEntries } = req.body;
    
    const error = validateBody(req.body, ['entry']);
    if (error) return res.status(400).json({ error });
    
    let context = `Today's entry:\n${JSON.stringify(entry, null, 2)}`;
    if (previousEntries && previousEntries.length > 0) {
      context += `\n\nPrevious entries for comparison:\n${JSON.stringify(previousEntries.slice(-3), null, 2)}`;
    }
    
    const reflection = await chatCompletion(REFLECTION_PROMPT, context);
    res.json({ reflection });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/ai/weekly-summary
 * Generate weekly summary
 */
router.post('/weekly-summary', checkAI, async (req, res) => {
  try {
    const { entries } = req.body;
    
    if (!entries || entries.length === 0) {
      return res.status(400).json({ error: 'No entries provided for weekly summary' });
    }
    
    const context = `Weekly entries (${entries.length} days):\n${JSON.stringify(entries, null, 2)}`;
    const summary = await chatCompletion(WEEKLY_SUMMARY_PROMPT, context);
    res.json({ summary });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/ai/monthly-summary
 * Generate monthly summary
 */
router.post('/monthly-summary', checkAI, async (req, res) => {
  try {
    const { entries } = req.body;
    
    if (!entries || entries.length === 0) {
      return res.status(400).json({ error: 'No entries provided for monthly summary' });
    }
    
    const context = `Monthly entries (${entries.length} days):\n${JSON.stringify(entries, null, 2)}`;
    const summary = await chatCompletion(MONTHLY_SUMMARY_PROMPT, context);
    res.json({ summary });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/ai/analyze-earnings
 * Analyze earnings data
 */
router.post('/analyze-earnings', checkAI, async (req, res) => {
  try {
    const { entries } = req.body;
    
    if (!entries || entries.length === 0) {
      return res.status(400).json({ error: 'No entries provided for earnings analysis' });
    }
    
    const earningsData = entries.map(e => ({
      date: e.date,
      earnings: e.earnings,
      expenses: e.expenses,
      profit: e.profit || e.earnings - e.expenses,
      source: e.earningSource,
    }));
    
    const context = `Earnings data (${entries.length} days):\n${JSON.stringify(earningsData, null, 2)}`;
    const analysis = await chatCompletion(EARNINGS_ANALYSIS_PROMPT, context);
    res.json({ analysis });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/ai/analyze-sleep
 * Analyze sleep data
 */
router.post('/analyze-sleep', checkAI, async (req, res) => {
  try {
    const { entries } = req.body;
    
    if (!entries || entries.length === 0) {
      return res.status(400).json({ error: 'No entries provided for sleep analysis' });
    }
    
    const sleepData = entries.map(e => ({
      date: e.date,
      sleepTime: e.sleepTime,
      wakeTime: e.wakeTime,
      duration: e.totalSleepDuration,
      mood: e.mood,
      productivity: e.productivityRating,
    }));
    
    const context = `Sleep data (${entries.length} days):\n${JSON.stringify(sleepData, null, 2)}`;
    const analysis = await chatCompletion(SLEEP_ANALYSIS_PROMPT, context);
    res.json({ analysis });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
