// ===== AI Provider Abstraction Layer =====
// Supports: OpenAI, OpenAI-compatible APIs, and offline fallback

const OpenAI = require('openai');

/**
 * Create OpenAI client based on environment configuration
 */
const createClient = () => {
  const apiKey = process.env.OPENAI_API_KEY;
  const baseURL = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
  
  if (!apiKey) {
    return null; // No API key = offline mode
  }
  
  return new OpenAI({
    apiKey,
    baseURL,
  });
};

/**
 * Send a chat completion request
 * @param {string} systemPrompt - System instruction
 * @param {string} userMessage - User message
 * @param {object} options - Additional options
 * @returns {Promise<string>} AI response text
 */
const chatCompletion = async (systemPrompt, userMessage, options = {}) => {
  const client = createClient();
  
  if (!client) {
    throw new Error('AI API not configured. Set OPENAI_API_KEY in .env file.');
  }
  
  const model = process.env.AI_MODEL || 'gpt-3.5-turbo';
  const maxTokens = parseInt(process.env.MAX_TOKENS) || 1000;
  
  try {
    const completion = await client.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      max_tokens: maxTokens,
      temperature: options.temperature || 0.7,
      ...options,
    });
    
    return completion.choices[0]?.message?.content || 'No response generated.';
  } catch (error) {
    console.error('AI Provider Error:', error.message);
    
    if (error.status === 401) {
      throw new Error('Invalid API key. Please check your OPENAI_API_KEY.');
    }
    if (error.status === 429) {
      throw new Error('Rate limit reached. Please try again later.');
    }
    if (error.status === 503) {
      throw new Error('AI service temporarily unavailable.');
    }
    
    throw new Error(`AI request failed: ${error.message}`);
  }
};

/**
 * Check if AI is configured and available
 */
const isAvailable = () => {
  return !!process.env.OPENAI_API_KEY;
};

module.exports = {
  createClient,
  chatCompletion,
  isAvailable,
};
