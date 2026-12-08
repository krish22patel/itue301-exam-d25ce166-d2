// charge = Rs 50 + Rs 20 x weightKg; x 1.5 for express; rounded to the nearest rupee.
// Example: 2 kg express = (50 + 40) x 1.5 = Rs 135.
function calculateCharge(weightKg, serviceType) {
  const base = 50 + 20 * weightKg;
  const multiplier = serviceType === 'express' ? 1.5 : 1;
  return Math.round(base * multiplier);
}

module.exports = calculateCharge;
