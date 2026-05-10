const config = require('../utils/config');
const { log } = require('../utils/logger');

const BASE = 'https://api.apify.com/v2';

async function getTrends(industry, location) {
  if (!config.apifyApiToken) return [];

  const geo = deriveGeoCode(location);
  const keywords = buildKeywords(industry);
  const input = keywords.length > 0
    ? { mode: 'keyword', keywords, geo, timeRange: 'today 12-m' }
    : { mode: 'trending', geo };

  try {
    // 1. Start async run — pure HTTP actor, no browser, fast
    const startRes = await fetch(
      `${BASE}/acts/automation-lab~google-trends-scraper/runs?token=${config.apifyApiToken}&memory=256`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) }
    );
    if (!startRes.ok) {
      log('warn', 'Apify start failed', { status: startRes.status });
      return [];
    }
    const { data: run } = await startRes.json();
    log('info', 'Apify run started', { runId: run.id, actor: 'automation-lab~google-trends-scraper' });

    // 2. Poll — pure HTTP actor typically finishes in 5–15s
    const deadline = Date.now() + 60000;
    let status = run.status;
    while (['RUNNING', 'READY'].includes(status) && Date.now() < deadline) {
      await sleep(3000);
      const pollRes = await fetch(`${BASE}/actor-runs/${run.id}?token=${config.apifyApiToken}`);
      if (!pollRes.ok) break;
      ({ data: { status } } = await pollRes.json());
      log('info', 'Apify poll', { status });
    }

    if (status !== 'SUCCEEDED') {
      log('warn', 'Apify run did not succeed', { status });
      return [];
    }

    // 3. Fetch dataset
    const dataRes = await fetch(
      `${BASE}/datasets/${run.defaultDatasetId}/items?token=${config.apifyApiToken}&limit=20`
    );
    if (!dataRes.ok) return [];

    const items = await dataRes.json();
    const trends = parseItems(items, industry);
    log('info', 'Apify trends fetched', { count: trends.length });
    return trends;
  } catch (err) {
    log('warn', 'Apify trends error', { message: err.message });
    return [];
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function buildKeywords(industry) {
  if (!industry || !industry.trim()) return [];
  const base = industry.trim();
  return [
    base,
    `${base} automation`,
    `${base} AI software`,
    `${base} trends ${new Date().getFullYear()}`,
  ];
}

function deriveGeoCode(location) {
  const lower = (location || '').toLowerCase();
  if (lower.includes('uk') || lower.includes('england') || lower.includes('britain')) return 'GB';
  if (lower.includes('canada')) return 'CA';
  if (lower.includes('australia')) return 'AU';
  return 'US';
}

function parseItems(items, industry) {
  if (!Array.isArray(items) || items.length === 0) return [];

  // Score and sort by search volume / rank
  const scored = items
    .filter(item => item.keyword || item.title || item.query)
    .map((item, idx) => {
      const keyword = item.keyword || item.title || item.query || '';
      // Use searchVolume if present, otherwise derive score from rank (lower rank = higher interest)
      const interest = item.searchVolume
        ? Math.min(100, Math.round(item.searchVolume / 1000))
        : Math.max(10, 100 - idx * 5);
      const related = (item.relatedQueries || item.categories || [])
        .slice(0, 3)
        .map(r => (typeof r === 'string' ? r : r.query || r.title || ''))
        .filter(Boolean);
      return { keyword, interest, related };
    })
    .slice(0, 8);

  return scored;
}

module.exports = { getTrends };
