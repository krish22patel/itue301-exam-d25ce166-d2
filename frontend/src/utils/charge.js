// Same rule as the server: Rs 50 + Rs 20 per kg, x 1.5 for express, rounded.
// The server recalculates the charge on booking; this is only the estimate.
export function calculateCharge(weightKg, serviceType) {
  const base = 50 + 20 * weightKg;
  const multiplier = serviceType === 'express' ? 1.5 : 1;
  return Math.round(base * multiplier);
}
