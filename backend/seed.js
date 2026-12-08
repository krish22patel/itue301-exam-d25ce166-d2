// Seeds 3 hubs (one not operational) and one delivery-agent account.
// Safe to run more than once: existing records are left as they are.
// Usage: npm run seed
require('dotenv').config();

const bcrypt = require('bcrypt');
const mongoose = require('mongoose');

const connectDB = require('./config/db');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const HUBS = [
  { name: 'Anand Central Hub', city: 'Anand', pincode: '388001', isOperational: true },
  { name: 'Vadodara West Hub', city: 'Vadodara', pincode: '390007', isOperational: true },
  { name: 'Ahmedabad North Hub', city: 'Ahmedabad', pincode: '380015', isOperational: false },
];

// Demo agent. The register endpoint can never create an agent, so the role
// is set directly in the database here.
const AGENT = {
  name: 'Demo Agent',
  email: 'agent@swiftparcel.com',
  phone: '9000000001',
  role: 'agent',
};
const AGENT_PASSWORD = process.env.SEED_AGENT_PASSWORD || 'Agent@123';

async function seed() {
  await connectDB();

  for (const hub of HUBS) {
    const exists = await Hub.findOne({ name: hub.name });
    if (exists) {
      console.log(`Hub already present: ${hub.name}`);
    } else {
      await Hub.create(hub);
      console.log(`Hub created: ${hub.name}`);
    }
  }

  const agentExists = await Customer.findOne({ email: AGENT.email });
  if (agentExists) {
    console.log(`Agent already present: ${AGENT.email}`);
  } else {
    const password = await bcrypt.hash(AGENT_PASSWORD, 10);
    await Customer.create({ ...AGENT, password });
    console.log(`Agent created: ${AGENT.email}`);
  }
}

seed()
  .catch((err) => {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
