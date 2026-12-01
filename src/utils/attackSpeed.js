export const JOB_DEFAULTS = {
  0: { weapon_speed: 2, quicken: 1, fury: 4, final_speed: 0.25, pet_equipment: 0 },
  1: { weapon_speed: 2.2, quicken: 1.5, fury: 1, final_speed: 0.25, pet_equipment: 0 },
  2: { weapon_speed: 1.8, quicken: 1.5, fury: 1, final_speed: 0.25, pet_equipment: 0 },
  3: { weapon_speed: 2.4, quicken: 1.5, fury: 1, final_speed: 0.25, pet_equipment: 0 },
  4: { weapon_speed: 2.2, quicken: 1.5, fury: 1, final_speed: 0.25, pet_equipment: 0 },
};

export const WEAPON_SPEED_OPTIONS = {
  0: [
    { value: 2, labelKey: 'ancient' },
    { value: 2.2, labelKey: 'collo' },
  ],
  1: [
    { value: 2.2, labelKey: 'ancient' },
    { value: 2.3, labelKey: 'collo' },
  ],
  2: [
    { value: 1.8, labelKey: 'ancient' },
    { value: 2, labelKey: 'collo' },
  ],
  3: [
    { value: 2.4, labelKey: 'ancient' },
    { value: 2.5, labelKey: 'collo' },
  ],
  4: [
    { value: 2.2, labelKey: 'ancient' },
    { value: 2.3, labelKey: 'collo' },
  ],
};

/**
 * Compute required rune/equipment attack speed (%) to reach target final attack speed.
 */
export function computeRequiredEquipSpeed({
  weapon_speed,
  stat,
  personality,
  secret,
  union_speed,
  pet_equipment,
  quicken,
  fury,
  final_speed,
}) {
  const ws = Number(weapon_speed);
  const fs = Number(final_speed);
  if (!ws || !fs) return '';
  const st = Number(stat) || 0;
  const pers = Number(personality) || 0;
  const sec = (Number(secret) || 0) / 100;
  const uni = (Number(union_speed) || 0) / 100;
  const pet = (Number(pet_equipment) || 0) / 100;
  const f = Number(fury) || 1;
  const q = Number(quicken) || 1;

  const equipSpeed =
    (1.0 - st - pers - sec - uni - pet - (fs / ws) * (1.0 + f - 1.0 + q - 1.0)) * 100;

  if (equipSpeed < 0) return 0;
  return equipSpeed.toFixed(3);
}

/**
 * Compute final attack speed from rune/equipment attack speed (%).
 */
export function computeFinalSpeed({
  weapon_speed,
  stat,
  personality,
  secret,
  union_speed,
  equip_speed,
  pet_equipment,
  quicken,
  fury,
}) {
  const ws = Number(weapon_speed);
  if (!ws) return '';
  const st = Number(stat) || 0;
  const pers = Number(personality) || 0;
  const sec = (Number(secret) || 0) / 100;
  const uni = (Number(union_speed) || 0) / 100;
  const eq = (Number(equip_speed) || 0) / 100;
  const pet = (Number(pet_equipment) || 0) / 100;
  const f = Number(fury) || 1;
  const q = Number(quicken) || 1;

  const finalSpeed = (ws * (1.0 - st - pers - sec - uni - eq - pet)) / (1.0 + f - 1.0 + q - 1.0);
  if (finalSpeed < 0.25) return 0.25;
  return finalSpeed.toFixed(3);
}
