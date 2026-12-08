const parcelEvents = require('../events/parcelEvents');

const SMS_DELAY_MS = 2000;

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Simulates sending an SMS, which takes 2 seconds. emit() returns as soon as
// this function reaches its first await, so the API response is not held up.
parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(
      `[NOTIFY] start ${new Date().toISOString()} - SMS for ${trackingId} to ${email} (destination: ${destinationCity})`
    );
    await delay(SMS_DELAY_MS);
    console.log(`[NOTIFY] done  ${new Date().toISOString()} - SMS for ${trackingId} sent`);
  } catch (err) {
    // A failed notification must never crash the server.
    console.error(`[NOTIFY] failed for ${trackingId}: ${err.message}`);
  }
});
