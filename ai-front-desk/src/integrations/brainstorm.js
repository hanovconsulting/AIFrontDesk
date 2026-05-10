const OpenAI = require('openai');
const config = require('../utils/config');
const { log } = require('../utils/logger');
const { get, set } = require('../utils/cache');

const client = new OpenAI({ apiKey: config.openaiApiKey });

// Fetch and analyze Texas Lottery Sales data for trends
async function fetchTexasTrends() {
  const cacheKey = 'texas-lottery-trends';
  let cached = get(cacheKey);
  if (cached) return cached;

  try {
    // API: Texas Lottery Sales dataset (filter for recent fiscal year)
    const response = await fetch('https://data.texas.gov/resource/beka-uwfq.json?$limit=500&$where=fiscal_year=2026');
    const data = await response.json();

    // Analyze: Group by month, calculate totals, detect spikes
    const monthlySales = data.reduce((acc, item) => {
      const date = new Date(item.fiscal_month_year);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      acc[monthKey] = (acc[monthKey] || 0) + parseFloat(item.total_sales || 0);
      return acc;
    }, {});

    const months = Object.keys(monthlySales).sort();
    const latest = months[months.length - 1];
    const prev = months[months.length - 2];
    const spike = prev && monthlySales[latest] > monthlySales[prev] * 1.2; // 20% increase

    const trends = [{
      keyword: 'Texas Lottery Sales Surge',
      interest: spike ? 85 : 50,
      related: ['Consumer Spending', 'Event-Driven Demand']
    }];

    set(cacheKey, trends, 3600000); // Cache for 1 hour
    return trends;
  } catch (error) {
    log('error', 'Failed to fetch Texas trends', error);
    return [];
  }
}

async function generateBrainstorm({ industry, location, trends }) {
  // Fetch Texas-specific trends
  const texasTrends = await fetchTexasTrends();
  const allTrends = [...trends, ...texasTrends];

  const trendContext = allTrends.length > 0
    ? `Live trend data from Google Trends and Texas datasets:\n${allTrends.map(t => `- "${t.keyword}" (interest: ${t.interest}/100${t.related.length ? ', related: ' + t.related.join(', ') : ''})`).join('\n')}`
    : `No live trend data available. Use your knowledge of current industry trends.`;

  const prompt = `You are an AI business strategy advisor specializing in helping service businesses adopt AI automation.

Industry: ${industry}
Location: ${location}
${trendContext}

Generate a practical brainstorm report in JSON format with exactly this structure:
{
  "trends": [
    { "title": "short trend name", "description": "1 sentence why this matters now", "trendScore": 0-100 }
  ],
  "ideas": [
    {
      "title": "AI opportunity name",
      "emoji": "single relevant emoji",
      "problem": "1 sentence pain point this solves",
      "aiSolution": "1-2 sentence description of the AI solution",
      "implementationSteps": ["step 1", "step 2", "step 3"],
      "expectedBenefit": "quantified benefit (e.g. '30% fewer missed calls')",
      "effort": "Easy|Medium|Hard",
      "roi": "High|Medium|Low"
    }
  ],
  "localInsights": [
    { "insight": "short insight title", "why": "1 sentence explanation specific to the location and season/demographics" }
  ]
}

Rules:
- Return 4-5 trends
- Return 4 ideas (mix of Easy/Medium/Hard effort)
- Return 3-4 local insights specific to ${location} geography, demographics, climate, or local economy
- Make everything highly specific to ${industry} businesses, not generic
- The ideas should build on the trends provided
- Return ONLY valid JSON, no markdown, no explanation`;

  try {
    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      max_tokens: 1500,
      temperature: 0.7,
      messages: [
        { role: 'system', content: 'You are a JSON-only responder. Output only valid JSON.' },
        { role: 'user', content: prompt }
      ]
    });

    const content = response.choices[0].message.content.trim();
    const cleaned = content.startsWith('```') ? content.replace(/```json?\n?/g, '').replace(/```$/g, '').trim() : content;
    const result = JSON.parse(cleaned);

    if (!Array.isArray(result.trends) || !Array.isArray(result.ideas) || !Array.isArray(result.localInsights)) {
      throw new Error('Invalid brainstorm JSON structure');
    }

    return result;
  } catch (error) {
    log('error', 'Brainstorm generation failed', error);
    throw error;
  }
}

module.exports = { generateBrainstorm };
