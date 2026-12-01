export const MAX_COPIES = 271;
export const RANDOM_COST = 10;
export const SELECT_COST = 50;

export function bounded(value, min = 0, max = 100000, integer = false) {
  const n = Number(value);
  const result = Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : min;
  return integer ? Math.floor(result) : result;
}

export function weeklyIncome(s) {
  const boss = (tier, times) => (45 - 5 * bounded(tier, 1, 5, true)) * bounded(times, 0, 100, true);
  return [
    ['World Boss', boss(s.worldTier, s.worldTimes)],
    ['Hero World Boss', boss(s.heroTier, s.heroTimes)],
    ['Field Boss', bounded(s.field) * 7 * 5],
    ['Thám Hiểm', bounded(s.expeditions) * 7 * 0.2 * bounded(s.expeditionTokens, 1, 1000, true)],
    ['Khai Quật Di Tích', (bounded(s.excavationHours, 0, 24) / 2) * 7],
    ['Challengers Shop', bounded(s.challenger, 0, 2, true) * 100],
    ['Battlefield of Victory Shop', (bounded(s.medal, 0, 2, true) * 200) / 2],
    ['Nguồn khác', bounded(s.extra)],
  ];
}

// Seed cố định giúp kết quả ổn định khi thay đổi thanh trượt thu nhập. Mỗi lượt mở có xác suất p=1/30.
// Cổ vật dư sau khi max cấp được đổi ngay lấy 5 Xu.
export function estimateRandom(owned, samples = 256) {
  const start = owned.map(n => bounded(n, 0, MAX_COPIES, true));
  const missing = start.reduce((sum, n) => sum + MAX_COPIES - n, 0);
  if (!missing) return { mean: 0, low: 0, high: 0, draws: 0 };
  let seed = 20261117;
  const random = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  };
  const costs = [];
  let totalDraws = 0;
  for (let run = 0; run < samples; run++) {
    const counts = start.slice();
    let left = missing;
    let draws = 0;
    let duplicates = 0;
    while (left > 0) {
      const index = Math.floor(random() * counts.length);
      draws++;
      if (counts[index] < MAX_COPIES) {
        counts[index]++;
        left--;
      } else {
        duplicates++;
      }
    }
    totalDraws += draws;
    costs.push(draws * RANDOM_COST - duplicates * 5);
  }
  costs.sort((a, b) => a - b);
  return {
    mean: costs.reduce((a, b) => a + b, 0) / samples,
    low: costs[Math.floor(samples * 0.1)],
    high: costs[Math.floor(samples * 0.9)],
    draws: totalDraws / samples,
  };
}

export function daysNeeded(cost, wallet, weekly) {
  const remaining = Math.max(0, cost - bounded(wallet));
  return remaining === 0 ? 0 : weekly > 0 ? Math.ceil((remaining * 7) / weekly) : null;
}
