const OpenAI = require('openai');
const config = require('../utils/config');
const { INTENT_CLASSIFIER_PROMPT } = require('../prompts/intent-classifier');
const { log } = require('../utils/logger');

const client = new OpenAI({ apiKey: config.openaiApiKey });

async function classifyIntent(transcript) {
  try {
    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      max_tokens: 500,
      messages: [
        { role: 'system', content: INTENT_CLASSIFIER_PROMPT },
        { role: 'user', content: transcript }
      ]
    });

    const content = response.choices[0].message.content;
    log('info', 'OpenAI response', { content });

    const intent = JSON.parse(content);
    if (!intent.service_type || !intent.urgency || !intent.customer_name || !intent.preferred_time || !intent.summary) {
      throw new Error('Invalid JSON structure from OpenAI');
    }

    return intent;
  } catch (error) {
    log('error', 'OpenAI classification failed', error);
    throw error;
  }
}

module.exports = { classifyIntent };
