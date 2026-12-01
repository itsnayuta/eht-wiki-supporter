export function sumMoveSpeed(moveBuffs) {
  return Object.values(moveBuffs).reduce((sum, value) => sum + (Number(value) || 0), 0);
}

export function requiredMoveSpeed(maxAmp, rate) {
  if (rate === 0) return 'N/A';
  return Math.ceil(maxAmp / (rate / 100));
}

export function currentMoveAmp(totalMoveSpeed, maxAmp, rate) {
  const amp = Math.min(totalMoveSpeed * (rate / 100), maxAmp);
  return Math.round(amp * 10) / 10;
}

export function moveSpeedDeficit(totalMoveSpeed, required) {
  if (required === 'N/A') return 'N/A';
  const diff = required - totalMoveSpeed;
  return diff > 0 ? diff : null;
}
