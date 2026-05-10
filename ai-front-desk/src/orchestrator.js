const { log } = require('./utils/logger');
const config = require('./utils/config');
const { createCallCard, updateCallCard, moveCardToZone, updateStatsPanel, urgencyConfig } = require('./integrations/miro');
const { classifyIntent } = require('./integrations/claude');
const { updateContact, bookAppointment, sendSMS, getNextAvailableSlot, getRecentCall, findContactByPhone, getContactById } = require('./integrations/ghl');

const processed = new Set();
const processing = new Set();
let stats = { calls: 0, booked: 0, conv: '0%', urgent: 0 };

// In-memory board state for SSE snapshot
const boardCards = [];

const now = Date.now();
const DEMO_CARDS = [
  {
    id: 'demo-1', miroBoardCardId: null,
    zone: 'incoming', status: 'incoming',
    urgency: 'emergency', color: '#ef4444',
    customerName: 'Maria Gonzalez', phone: '512-555-0142',
    address: '4821 Burnet Rd, Austin, TX',
    serviceType: 'AC Unit Failure',
    summary: 'Complete AC failure during extreme heat. Unit not blowing air and thermostat is unresponsive. Family with young children at home — needs immediate service.',
    slotLabel: '', updatedAt: now - 4 * 60000,
  },
  {
    id: 'demo-2', miroBoardCardId: null,
    zone: 'incoming', status: 'classified',
    urgency: 'same-day', color: '#ff7a1a',
    customerName: 'Derek Thompson', phone: '512-555-0389',
    address: '209 W 6th St, Austin, TX',
    serviceType: 'Refrigerant Leak',
    summary: 'Ice forming on outdoor unit with reduced cooling performance. Suspected refrigerant leak — customer available for a same-day visit this afternoon.',
    slotLabel: 'Today, 4:00 PM', updatedAt: now - 12 * 60000,
  },
  {
    id: 'demo-3', miroBoardCardId: null,
    zone: 'booked', status: 'booked',
    urgency: 'flexible', color: '#16a34a',
    customerName: 'Sandra Kim', phone: '512-555-0217',
    address: '1100 Congress Ave, Austin, TX',
    serviceType: 'Annual Maintenance',
    summary: 'Routine seasonal tune-up. Customer wants filters replaced and system efficiency evaluated before peak summer heat.',
    slotLabel: 'Fri, May 10 · 10:00 AM', updatedAt: now - 28 * 60000,
  },
  {
    id: 'demo-4', miroBoardCardId: null,
    zone: 'inProgress', status: 'inProgress',
    urgency: 'urgent', color: '#ef4444',
    customerName: 'James Okafor', phone: '512-555-0451',
    address: '3300 E Cesar Chavez St, Austin, TX',
    serviceType: 'Furnace Not Igniting',
    summary: 'Technician on site. Gas furnace fails to ignite and pilot light goes out repeatedly. Checking ignitor and gas valve — parts may need to be ordered.',
    slotLabel: 'Today, 9:00 AM', updatedAt: now - 45 * 60000,
  },
  {
    id: 'demo-5', miroBoardCardId: null,
    zone: 'booked', status: 'booked',
    urgency: 'flexible', color: '#16a34a',
    customerName: 'Rachel Torres', phone: '512-555-0033',
    address: '7812 Shoal Creek Blvd, Austin, TX',
    serviceType: 'Thermostat Replacement',
    summary: 'Old thermostat showing incorrect readings and failing to hold set temperature. Customer wants a smart thermostat installed and connected to Wi-Fi.',
    slotLabel: 'Sat, May 11 · 2:00 PM', updatedAt: now - 72 * 60000,
  },
];
DEMO_CARDS.forEach(c => boardCards.push(c));

// Seed stats from demo cards
{
  const booked = boardCards.filter(c => c.zone === 'booked').length;
  const urgent = boardCards.filter(c => c.urgency === 'emergency' || c.urgency === 'urgent').length;
  const calls = boardCards.length;
  stats = { calls, booked, conv: `${Math.round((booked / calls) * 100)}%`, urgent };
}

function upsertCard(card) {
  const idx = boardCards.findIndex(c => c.id === card.id);
  if (idx >= 0) boardCards[idx] = { ...boardCards[idx], ...card };
  else boardCards.push(card);
}

function getBoardState() { return boardCards; }
function getStats() { return stats; }

function recalculateStats() {
  const calls = boardCards.length;
  const booked = boardCards.filter(c => c.zone === 'booked').length;
  const urgent = boardCards.filter(c => c.urgency === 'emergency').length;
  stats = { calls, booked, conv: calls > 0 ? `${Math.round((booked / calls) * 100)}%` : '0%', urgent };
  return stats;
}

function removeCard(id) {
  const idx = boardCards.findIndex(c => c.id === id);
  if (idx >= 0) boardCards.splice(idx, 1);
  return recalculateStats();
}

function updateCardZone(id, zone) {
  const idx = boardCards.findIndex(c => c.id === id);
  if (idx < 0) return null;
  boardCards[idx] = { ...boardCards[idx], zone, updatedAt: Date.now() };
  return { card: boardCards[idx], stats: recalculateStats() };
}

function resolveStartTime(preferred) {
  if (!preferred) return null;
  if (!isNaN(Date.parse(preferred))) return new Date(preferred).toISOString();
  const now = new Date();
  const lower = preferred.toLowerCase();
  if (lower.includes('tonight') || lower.includes('today')) {
    now.setHours(18, 0, 0, 0);
  } else if (lower.includes('tomorrow morning')) {
    now.setDate(now.getDate() + 1); now.setHours(9, 0, 0, 0);
  } else if (lower.includes('tomorrow afternoon')) {
    now.setDate(now.getDate() + 1); now.setHours(13, 0, 0, 0);
  } else if (lower.includes('tomorrow')) {
    now.setDate(now.getDate() + 1); now.setHours(9, 0, 0, 0);
  } else if (lower.includes('morning')) {
    now.setHours(9, 0, 0, 0);
  } else if (lower.includes('afternoon')) {
    now.setHours(13, 0, 0, 0);
  } else {
    now.setDate(now.getDate() + 1); now.setHours(9, 0, 0, 0);
  }
  return now.toISOString();
}

function formatSlot(isoTime) {
  if (!isoTime) return 'TBD';
  try {
    return new Date(isoTime).toLocaleString('en-US', {
      weekday: 'short', month: 'short', day: 'numeric',
      hour: 'numeric', minute: '2-digit', hour12: true,
      timeZone: 'America/Chicago'
    });
  } catch { return isoTime; }
}

async function handleCall(payload, broadcast = () => {}) {
  let callDetailsObj = {};
  let contactDetailsObj = {};
  try { callDetailsObj = typeof payload.callDetails === 'string' ? JSON.parse(payload.callDetails) : (payload.callDetails || {}); } catch {}
  try { contactDetailsObj = typeof payload.contactDetails === 'string' ? JSON.parse(payload.contactDetails) : (payload.contactDetails || {}); } catch {}

  let callId = payload.call_id || payload.id || callDetailsObj.id
    || (payload.contact_id ? `ghl-${payload.contact_id}-${Math.floor(Date.now() / 30000)}` : `ghl-${Date.now()}`);
  let callerPhone = payload.caller_phone || payload.phone || payload['contact.phone']
    || contactDetailsObj.phone || contactDetailsObj.phone_raw || callDetailsObj.from || '';
  let contactId = payload.contact_id || payload.contactId || payload['contact.id']
    || contactDetailsObj.id || null;
  let contactName = payload.contact_name || payload['contact.name']
    || payload.full_name || payload.first_name || contactDetailsObj.name || null;
  if (contactName === 'Unknown' || contactName?.startsWith('Guest Visitor')) contactName = null;
  let transcript = payload.transcript || payload.summary || payload['call.summary'] || '';

  const isEmptyPayload = !callerPhone && !contactId && !transcript;
  if (isEmptyPayload) {
    const recent = await getRecentCall();
    if (recent) {
      callerPhone = recent.callerPhone;
      contactId = recent.contactId;
      contactName = recent.contactName;
      transcript = recent.transcript;
    }
  }

  callerPhone = callerPhone || 'Unknown';

  if (!contactId && callerPhone !== 'Unknown') {
    const found = await findContactByPhone(callerPhone);
    if (found) {
      contactId = found.id;
      if (!contactName) contactName = `${found.firstName || ''} ${found.lastName || ''}`.trim() || found.contactName || null;
    }
  }

  // Fetch address from GHL contact record
  let address = '';
  if (contactId) {
    const contact = await getContactById(contactId);
    if (contact) {
      const parts = [contact.address1, contact.city, contact.state].filter(Boolean);
      address = parts.join(', ');
      if (!contactName) contactName = `${contact.firstName || ''} ${contact.lastName || ''}`.trim() || contact.contactName || null;
    }
  }

  if (processed.has(callId) || processing.has(callId)) return;
  processing.add(callId);

  log('info', 'Handling call', { callId, callerPhone, contactId, hasTranscript: !!transcript });
  stats.calls++;
  await updateStatsPanel(stats);
  broadcast({ type: 'stats', stats });

  const cardUiId = callId;
  let miroBoardCardId;

  try {
    // 1. Create card in incoming zone
    miroBoardCardId = await createCallCard({ phone: callerPhone, urgency: 'flexible' });

    const incomingCard = {
      id: cardUiId, miroBoardCardId,
      zone: 'incoming', status: 'incoming',
      urgency: 'flexible', color: '#3b82f6',
      customerName: contactName || callerPhone,
      phone: callerPhone, address,
      serviceType: '', summary: '', slotLabel: '',
      updatedAt: Date.now()
    };
    upsertCard(incomingCard);
    broadcast({ type: 'card', card: incomingCard });

    // 2. Mark as processing
    await updateCallCard(miroBoardCardId, { color: '#f9ab00', title: `⏳ Processing...  |  ${callerPhone}`, description: `📞 ${callerPhone}` });
    const processingCard = { ...incomingCard, status: 'processing', color: '#f9ab00', updatedAt: Date.now() };
    upsertCard(processingCard);
    broadcast({ type: 'card', card: processingCard });

    // 3. Classify intent
    const textToClassify = transcript ||
      `Customer called from ${callerPhone}${contactName ? ` (${contactName})` : ''}. No call summary available.`;
    const intent = await classifyIntent(textToClassify);
    if (contactName && intent.customer_name === 'Unknown') intent.customer_name = contactName;
    const u = urgencyConfig(intent.urgency);

    // 4. Update card with classified details
    await updateCallCard(miroBoardCardId, {
      color: u.color,
      title: `${u.label}  |  ${intent.customer_name} · ${callerPhone}`,
      description: `${intent.service_type}\n${intent.summary}\n⏰ Preferred: ${intent.preferred_time}`
    });
    if (intent.urgency === 'emergency') stats.urgent++;

    const classifiedCard = {
      ...processingCard,
      status: 'classified',
      urgency: intent.urgency, color: u.color,
      customerName: intent.customer_name,
      serviceType: intent.service_type,
      summary: intent.summary,
      updatedAt: Date.now()
    };
    upsertCard(classifiedCard);
    broadcast({ type: 'card', card: classifiedCard });

    // 5. GHL: book + update contact + SMS
    let startTime = resolveStartTime(intent.preferred_time);
    try {
      startTime = await getNextAvailableSlot(config.ghlCalendarId) || startTime;
      if (contactId) {
        await Promise.all([
          updateContact(contactId, { name: intent.customer_name }),
          bookAppointment({ contactId, calendarId: config.ghlCalendarId, startTime })
        ]);
        await sendSMS(contactId, `Your ${intent.service_type} is confirmed for ${intent.preferred_time}. We'll text when the tech is on the way.`);
      }
    } catch (ghlError) {
      log('warn', 'GHL operations failed — card will still show', ghlError.message);
    }

    // 6. Final booked card
    const slotLabel = formatSlot(startTime);
    const addressLine = address ? `📍 ${address}\n` : '';
    await updateCallCard(miroBoardCardId, {
      color: '#16a34a',
      title: `✅ ${intent.customer_name} · ${callerPhone}`,
      description: `🔧 ${intent.service_type}\n${addressLine}⏰ ${slotLabel}\n${intent.summary}`
    });
    await moveCardToZone(miroBoardCardId, 'booked');

    const bookedCard = {
      ...classifiedCard,
      zone: 'booked', status: 'booked', color: '#16a34a',
      slotLabel, updatedAt: Date.now()
    };
    upsertCard(bookedCard);
    broadcast({ type: 'card', card: bookedCard });

    stats.booked++;
    stats.conv = `${Math.round((stats.booked / stats.calls) * 100)}%`;
    await updateStatsPanel(stats);
    broadcast({ type: 'stats', stats });

    log('info', 'Call fully handled', { miroBoardCardId, intent });
  } catch (error) {
    log('error', 'Error handling call', error);
    if (miroBoardCardId) {
      await updateCallCard(miroBoardCardId, { color: '#f97316', title: '⚠️ Error', description: error.message });
    }
    const errCard = {
      id: cardUiId, zone: 'incoming', status: 'error',
      urgency: 'flexible', color: '#f97316',
      customerName: contactName || callerPhone, phone: callerPhone,
      address, serviceType: 'Error', summary: error.message,
      slotLabel: '', updatedAt: Date.now()
    };
    upsertCard(errCard);
    broadcast({ type: 'card', card: errCard });
  } finally {
    processing.delete(callId);
    processed.add(callId);
  }
}

module.exports = { handleCall, getBoardState, getStats, removeCard, updateCardZone };
