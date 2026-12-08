require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/db');

// Register the background listener once, at server start (Task 5c).
require('./listeners/notificationListener');

const PORT = process.env.PORT || 5000;

async function start() {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    console.error('Missing MONGO_URI or JWT_SECRET. Copy .env.example to .env and fill it in.');
    process.exit(1);
  }

  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`SwiftParcel API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
