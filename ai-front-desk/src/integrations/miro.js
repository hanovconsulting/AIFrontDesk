const axios = require('axios');
const config = require('../utils/config');
const { log } = require('../utils/logger');

const MIRO_API_BASE = 'https://api.miro.com/v2';
const HEADERS = { Authorization: `Bearer ${config.miroAccessToken}` };

// Absolute board coordinates — top of each kanban frame column
const ZONES = {
  incoming:   { x: -97,  y: -50 },
  booked:     { x: 946,  y: -50 },
  inProgress: { x: 2032, y: -50 }
};
const CARD_SPACING = 230;

// Track y-offset per zone so cards stack instead of overlap
const cardYOffsets = { incoming: 0, booked: 0, inProgress: 0 };

function resetCardOffsets() {
  cardYOffsets.incoming = 0;
  cardYOffsets.booked = 0;
  cardYOffsets.inProgress = 0;
}

const STATS_IDS = {
  calls:  '3458764671158185611',
  booked: '3458764671158185467',
  conv:   '3458764671158185476',
  urgent: '3458764671158185613'
};

const URGENCY = {
  emergency: { label: '🔴 URGENT',  color: '#ef4444' },
  'same-day': { label: '🟠 HIGH',   color: '#f97316' },
  flexible:   { label: '🔵 NORMAL', color: '#3b82f6' }
};

function urgencyConfig(level) {
  return URGENCY[level] || URGENCY.flexible;
}

async function createCallCard({ phone, urgency }) {
  const u = urgencyConfig(urgency);
  const y = ZONES.incoming.y + cardYOffsets.incoming;
  cardYOffsets.incoming += CARD_SPACING;
  try {
    const response = await axios.post(`${MIRO_API_BASE}/boards/${config.miroBoardId}/cards`, {
      data: {
        title: `${u.label}  |  Incoming Call`,
        description: `📞 ${phone || 'Unknown'}`
      },
      style: { cardTheme: u.color },
      position: { x: ZONES.incoming.x, y, origin: 'center' }
    }, { headers: HEADERS });
    log('info', 'Created Miro card', { cardId: response.data.id });
    return response.data.id;
  } catch (error) {
    log('error', 'Failed to create Miro card', error.response?.data);
    throw error;
  }
}

async function updateCallCard(cardId, updates) {
  try {
    const patchData = { data: {} };
    if (updates.color)       patchData.style = { cardTheme: updates.color };
    if (updates.title)       patchData.data.title = updates.title;
    if (updates.description) patchData.data.description = updates.description;
    await axios.patch(`${MIRO_API_BASE}/boards/${config.miroBoardId}/cards/${cardId}`, patchData, { headers: HEADERS });
    log('info', 'Updated Miro card', { cardId });
  } catch (error) {
    log('error', 'Failed to update Miro card', error.response?.data);
  }
}

async function moveCardToZone(cardId, zone) {
  const y = ZONES[zone].y + cardYOffsets[zone];
  cardYOffsets[zone] += CARD_SPACING;
  try {
    await axios.patch(`${MIRO_API_BASE}/boards/${config.miroBoardId}/cards/${cardId}`, {
      position: { x: ZONES[zone].x, y, origin: 'center' }
    }, { headers: HEADERS });
    log('info', 'Moved Miro card to zone', { cardId, zone });
  } catch (error) {
    log('error', 'Failed to move Miro card', error.response?.data);
  }
}

async function updateStatsPanel(stats) {
  const updates = [
    { id: STATS_IDS.calls,  content: `Calls\n${stats.calls}` },
    { id: STATS_IDS.booked, content: `Booked\n${stats.booked}` },
    { id: STATS_IDS.conv,   content: `Conv\n${stats.conv}` },
    { id: STATS_IDS.urgent, content: `Urgent\n${stats.urgent}` }
  ];
  for (const u of updates) {
    try {
      await axios.patch(`${MIRO_API_BASE}/boards/${config.miroBoardId}/sticky_notes/${u.id}`, {
        data: { content: u.content }
      }, { headers: HEADERS });
    } catch (error) {
      log('error', 'Failed to update stats', { id: u.id, error: error.response?.data });
    }
  }
  log('info', 'Updated stats panel', stats);
}

module.exports = { createCallCard, updateCallCard, moveCardToZone, updateStatsPanel, urgencyConfig, resetCardOffsets };
