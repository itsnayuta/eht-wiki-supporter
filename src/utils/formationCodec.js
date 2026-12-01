export const TILE_W = 84;
export const TILE_H = 60;
export const MAX_UNITS = 10;

export const JOB_COLORS = {
  Oppositer: '#5fd0e8',
  'Star Shooter': '#7ee07e',
  'Battle Commander': '#ff8fd0',
  Deathbringer: '#b98cff',
  'High Priest': '#ffe9a8',
  'Mana Lord': '#66d9c8',
  'Sword Emperor': '#ff8080',
  'Holy Knight': '#facc15',
  Deadeye: '#86efac',
  Overlord: '#a78bfa',
  오포지터: '#5fd0e8',
  스타슈터: '#7ee07e',
  배틀커맨더: '#ff8fd0',
  데스브링어: '#b98cff',
  하이프리스트: '#ffe9a8',
  마나로드: '#66d9c8',
};

export function jobColor(job) {
  if (JOB_COLORS[job]) return JOB_COLORS[job];
  let hash = 0;
  for (let i = 0; i < job.length; i++) {
    hash = (hash * 31 + job.charCodeAt(i)) % 360;
  }
  return `hsl(${hash}, 70%, 68%)`;
}

export function encodeFormationSide(slots) {
  const parts = [];
  slots.forEach((unit, i) => {
    if (unit) parts.push([i, unit.name, unit.job].join('|'));
  });
  const body = parts.join(';');
  const b64 = btoa(String.fromCharCode(...new TextEncoder().encode(body)));
  return 'EHT1:' + b64;
}

export function decodeFormationSide(code) {
  const trimmed = (code || '').trim();
  if (trimmed.indexOf('EHT1:') !== 0) {
    throw new Error('Mã đội hình không đúng định dạng (phải bắt đầu bằng EHT1:).');
  }
  const bin = atob(trimmed.slice(5));
  const bytes = Uint8Array.from(bin, ch => ch.charCodeAt(0));
  const body = new TextDecoder().decode(bytes);
  const slots = new Array(16).fill(null);
  if (body) {
    body.split(';').forEach(part => {
      const [idx, name, job] = part.split('|');
      const i = Number(idx);
      if (Number.isInteger(i) && i >= 0 && i < 16 && name) {
        slots[i] = { name, job: job || 'Chưa chọn nghề' };
      }
    });
  }
  return slots;
}
