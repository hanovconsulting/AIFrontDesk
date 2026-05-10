require('dotenv').config();

const requiredEnvVars = [
  'GHL_API_KEY',
  'GHL_LOCATION_ID',
  'GHL_CALENDAR_ID',
  'OPENAI_API_KEY',
  'MIRO_ACCESS_TOKEN',
  'MIRO_BOARD_ID'
];

function validateConfig() {
  const missing = requiredEnvVars.filter(key => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

validateConfig();

module.exports = {
  ghlApiKey: process.env.GHL_API_KEY,
  ghlLocationId: process.env.GHL_LOCATION_ID,
  ghlCalendarId: process.env.GHL_CALENDAR_ID,
  openaiApiKey: process.env.OPENAI_API_KEY,
  miroAccessToken: process.env.MIRO_ACCESS_TOKEN,
  miroBoardId: process.env.MIRO_BOARD_ID,
  apifyApiToken: process.env.APIFY_API_TOKEN || null,
  port: process.env.PORT || 3000
};