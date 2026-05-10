const axios = require('axios');
const config = require('../src/utils/config');

const CONTACT_ID = 'clfbPLzQkqxZdFFtgRut';
const PORT = config.port;

const scenarios = {
  emergency: {
    call_id: 'demo-emergency-' + Date.now(),
    caller_phone: '512-555-0101',
    contact_id: CONTACT_ID,
    transcript: "Hi, my AC is completely out. It's 95 degrees outside and I have kids in the house. Can someone come tonight? This is an emergency."
  },
  sameday: {
    call_id: 'demo-sameday-' + Date.now(),
    caller_phone: '512-555-0202',
    contact_id: CONTACT_ID,
    transcript: "Hey, my furnace stopped working this morning. The house is getting cold. I'd really like someone to come out today if possible. My name is John."
  },
  flexible: {
    call_id: 'demo-flexible-' + Date.now(),
    caller_phone: '512-555-0303',
    contact_id: CONTACT_ID,
    transcript: "Hi there, this is Maria. My AC has been making a weird noise for a few days. Not urgent but I'd like someone to check it out this week."
  }
};

async function simulateCall(scenario = 'emergency') {
  const payload = scenarios[scenario];
  if (!payload) {
    console.error('Unknown scenario. Use: emergency, sameday, flexible');
    process.exit(1);
  }

  console.log(`\n🚀 Simulating "${scenario}" call...`);
  console.log('Transcript:', payload.transcript);
  console.log('');

  try {
    const response = await axios.post(`http://localhost:${PORT}/webhook/ghl`, payload);
    console.log('✅ Webhook accepted:', response.status);
    console.log('⏳ Watch your Miro board for live updates...');
  } catch (error) {
    console.error('❌ Simulation failed:', error.message);
  }
}

const arg = process.argv[2] || 'emergency';
simulateCall(arg);
