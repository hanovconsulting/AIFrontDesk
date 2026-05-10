const express = require('express');
const cors = require('cors');
const { log } = require('./utils/logger');
const config = require('./utils/config');
let businessConfig = { ...require('./config/business') };
const { handleCall, getBoardState, getStats, removeCard, updateCardZone } = require('./orchestrator');
const { resetCardOffsets } = require('./integrations/miro');
const { getTrends } = require('./integrations/apify');
const { generateBrainstorm } = require('./integrations/brainstorm');
const cache = require('./utils/cache');

const app = express();
app.use(express.json());
app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }));

// SSE clients
const sseClients = new Set();

function broadcast(event) {
  const data = `data: ${JSON.stringify(event)}\n\n`;
  for (const res of sseClients) {
    try { res.write(data); } catch {}
  }
}

// Expose broadcast so orchestrator can call it
module.exports = { broadcast };

// SSE stream — sends full snapshot on connect, then live events
app.get('/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  sseClients.add(res);
  req.on('close', () => sseClients.delete(res));

  // Send full current state immediately
  res.write(`data: ${JSON.stringify({ type: 'state', cards: getBoardState(), stats: getStats() })}\n\n`);
});

app.get('/api/board', (req, res) => {
  res.json({ cards: getBoardState(), stats: getStats() });
});

app.get('/api/config', (req, res) => {
  res.json(businessConfig);
});

app.patch('/api/config', (req, res) => {
  const { name, tagline } = req.body;
  if (name !== undefined) businessConfig.name = name;
  if (tagline !== undefined) businessConfig.tagline = tagline;
  broadcast({ type: 'config', config: businessConfig });
  res.json(businessConfig);
});

app.get('/api/status', (req, res) => {
  res.json({
    ghl:    { connected: !!(config.ghlApiKey && config.ghlLocationId) },
    miro:   { connected: !!(config.miroAccessToken && config.miroBoardId) },
    openai: { connected: !!config.openaiApiKey },
  });
});

app.post('/webhook/ghl', async (req, res) => {
  const payload = { ...req.query, ...req.body };
  log('info', 'Received GHL webhook', { query: req.query, body: req.body });
  handleCall(payload, broadcast).catch(err => log('error', 'Error handling call', err));
  res.status(200).send('OK');
});

app.get('/webhook/test', async (req, res) => {
  log('info', 'Offline test triggered');
  const testPayload = {
    call_id: 'test-offline-' + Date.now(),
    caller_phone: '512-555-0182',
    contact_id: 'NaqrcvccqYqPNbaInVaQ',
    transcript: 'My AC broke, it\'s hot, need help tonight.'
  };
  await handleCall(testPayload, broadcast).catch(err => log('error', 'Offline test error', err));
  res.status(200).send('Test triggered');
});

app.post('/reset', async (req, res) => {
  resetCardOffsets();
  res.status(200).send('Reset OK');
});

app.patch('/api/cards/:id', (req, res) => {
  const { zone } = req.body;
  const valid = ['incoming', 'booked', 'inProgress'];
  if (!valid.includes(zone)) return res.status(400).send('Invalid zone');
  const result = updateCardZone(req.params.id, zone);
  if (result) {
    broadcast({ type: 'card', card: result.card });
    broadcast({ type: 'stats', stats: result.stats });
  }
  res.status(200).json({ ok: true });
});

app.delete('/api/cards/:id', (req, res) => {
  const updatedStats = removeCard(req.params.id);
  broadcast({ type: 'delete', id: req.params.id });
  broadcast({ type: 'stats', stats: updatedStats });
  res.status(200).send('OK');
});

app.post('/api/brainstorm', async (req, res) => {
  const { industry = 'HVAC', location = 'Austin, TX' } = req.body;
  const cacheKey = `${industry.toLowerCase()}:${location.toLowerCase()}`;

  const hit = cache.get(cacheKey);
  if (hit) {
    log('info', 'Brainstorm cache hit', { cacheKey });
    return res.json({ ...hit, cached: true });
  }

  try {
    const trends = config.apifyApiToken
      ? await getTrends(industry, location).catch(() => [])
      : [];
    const result = await generateBrainstorm({ industry, location, trends });
    result.liveData = trends.length > 0;
    result.cached = false;
    cache.set(cacheKey, result);
    res.json(result);
  } catch (err) {
    log('error', 'Brainstorm endpoint error', err);
    res.status(500).json({ error: 'Failed to generate brainstorm' });
  }
});

app.get('/health', (req, res) => res.status(200).send('OK'));

const port = config.port;
app.listen(port, () => log('info', `Server running on port ${port}`));
