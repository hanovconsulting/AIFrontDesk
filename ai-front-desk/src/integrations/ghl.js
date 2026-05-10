const axios = require('axios');
const config = require('../utils/config');
const { log } = require('../utils/logger');

const GHL_API_BASE = 'https://services.leadconnectorhq.com';
const GHL_HEADERS = {
  Authorization: `Bearer ${config.ghlApiKey}`,
  'Content-Type': 'application/json',
  Version: '2021-07-28'
};

async function updateContact(contactId, updates) {
  try {
    await axios.put(`${GHL_API_BASE}/contacts/${contactId}`, updates, { headers: GHL_HEADERS });
    log('info', 'Updated GHL contact', { contactId, updates });
  } catch (error) {
    log('error', 'Failed to update GHL contact', error.response?.data);
    throw error;
  }
}

async function bookAppointment({ contactId, calendarId, startTime }) {
  try {
    const response = await axios.post(`${GHL_API_BASE}/calendars/events/appointments`, {
      locationId: config.ghlLocationId,
      contactId,
      calendarId,
      startTime,
      title: 'HVAC Service',
      appointmentStatus: 'confirmed'
    }, { headers: GHL_HEADERS });
    log('info', 'Booked GHL appointment', { appointmentId: response.data.id });
    return response.data;
  } catch (error) {
    log('error', 'Failed to book GHL appointment', error.response?.data);
    throw error;
  }
}

async function sendSMS(contactId, message) {
  try {
    // Look up existing conversation for this contact
    const searchRes = await axios.get(`${GHL_API_BASE}/conversations/search`, {
      params: { locationId: config.ghlLocationId, contactId },
      headers: GHL_HEADERS
    });
    const conversationId = searchRes.data.conversations?.[0]?.id;
    if (!conversationId) {
      log('info', 'No conversation found for contact, skipping SMS', { contactId });
      return;
    }

    await axios.post(`${GHL_API_BASE}/conversations/messages`, {
      type: 'SMS',
      message,
      conversationId
    }, { headers: GHL_HEADERS });
    log('info', 'Sent GHL SMS', { contactId, conversationId });
  } catch (error) {
    log('error', 'Failed to send GHL SMS', error.response?.data);
    // Non-blocking — SMS failure should not abort the booking flow
  }
}

async function getNextAvailableSlot(calendarId) {
  const now = Date.now();
  const oneWeekOut = now + 7 * 24 * 60 * 60 * 1000;
  const response = await axios.get(
    `${GHL_API_BASE}/calendars/${calendarId}/free-slots?startDate=${now}&endDate=${oneWeekOut}&timezone=America%2FChicago`,
    { headers: GHL_HEADERS }
  );
  const dates = response.data;
  for (const date of Object.keys(dates).sort()) {
    const slots = dates[date]?.slots;
    if (slots?.length) return slots[0];
  }
  return null;
}

async function getContactById(contactId) {
  try {
    const res = await axios.get(`${GHL_API_BASE}/contacts/${contactId}`, { headers: GHL_HEADERS });
    return res.data.contact || res.data || null;
  } catch (error) {
    log('error', 'Failed to fetch contact by ID', error.response?.data);
    return null;
  }
}

async function findContactByPhone(phone) {
  try {
    const res = await axios.get(`${GHL_API_BASE}/contacts/`, {
      params: { locationId: config.ghlLocationId, query: phone },
      headers: GHL_HEADERS
    });
    return res.data.contacts?.[0] || null;
  } catch (error) {
    log('error', 'Failed to find contact by phone', error.response?.data);
    return null;
  }
}

async function getRecentCall() {
  try {
    // Fetch the most recently updated contact — the one who just called
    const res = await axios.get(`${GHL_API_BASE}/contacts/`, {
      params: { locationId: config.ghlLocationId, limit: 1 },
      headers: GHL_HEADERS
    });
    const contact = res.data.contacts?.[0];
    if (!contact) return null;

    // Get their most recent conversation for any notes/summary
    const convRes = await axios.get(`${GHL_API_BASE}/conversations/search`, {
      params: { locationId: config.ghlLocationId, contactId: contact.id, limit: 1 },
      headers: GHL_HEADERS
    });
    const conversation = convRes.data.conversations?.[0];
    const lastMessage = conversation?.lastMessageBody || '';

    return {
      contactId: contact.id,
      callerPhone: contact.phone || 'Unknown',
      contactName: `${contact.firstName || ''} ${contact.lastName || ''}`.trim() || contact.contactName || 'Unknown',
      transcript: lastMessage
    };
  } catch (error) {
    log('error', 'Failed to fetch recent call from GHL', error.response?.data);
    return null;
  }
}

module.exports = { updateContact, bookAppointment, sendSMS, getNextAvailableSlot, getRecentCall, findContactByPhone, getContactById };