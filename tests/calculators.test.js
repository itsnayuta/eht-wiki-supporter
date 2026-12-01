import { describe, it, expect } from 'vitest';
import KillsCalculator from '../src/components/KillsCalculator.vue';
import { computeRequiredEquipSpeed, computeFinalSpeed, JOB_DEFAULTS } from '../src/utils/attackSpeed';
import { sumMoveSpeed, requiredMoveSpeed, currentMoveAmp, moveSpeedDeficit } from '../src/utils/moveSpeed';
import { createInitialKillRecords, emptyKillRecord, recalculateKPHs } from '../src/utils/killsCalculator';
import { weeklyIncome, estimateRandom, daysNeeded, MAX_COPIES } from '../src/utils/relicCalculator';
import { normalizeState, DEFAULT_SETTINGS } from '../src/utils/relicStorage';
import { encodeFormationSide, decodeFormationSide } from '../src/utils/formationCodec';
import { relics } from '../src/data/relicData';

describe('Attack Speed Calculator', () => {
  it('calculates required equip speed and inverse final speed consistently', () => {
    const req = computeRequiredEquipSpeed({
      weapon_speed: 2,
      stat: 0.2,
      personality: 0.1,
      secret: 10,
      union_speed: 5,
      pet_equipment: 0,
      quicken: 1,
      fury: 4,
      final_speed: 0.25,
    });
    expect(req).toBe('5.000');

    const final = computeFinalSpeed({
      weapon_speed: 2,
      stat: 0.2,
      personality: 0.1,
      secret: 10,
      union_speed: 5,
      equip_speed: 5,
      pet_equipment: 0,
      quicken: 1,
      fury: 4,
    });
    expect(Number(final)).toBeCloseTo(0.25, 3);
  });

  it('clamps negative required equip speed to 0 and min final speed to 0.25', () => {
    const req = computeRequiredEquipSpeed({
      weapon_speed: 1.8,
      stat: 0.3,
      personality: 0.1,
      secret: 10,
      union_speed: 5,
      pet_equipment: 12,
      quicken: 1.5,
      fury: 4,
      final_speed: 0.25,
    });
    expect(req).toBe(0);
    expect(JOB_DEFAULTS[0].fury).toBe(4);
  });
});

describe('Move Speed Calculator', () => {
  it('sums move speed buffs and computes Gale/True Gale requirements', () => {
    const total = sumMoveSpeed({ clothes: 40, seal: 20, riding: 30, equipmentTotal: 210 });
    expect(total).toBe(300);
    expect(requiredMoveSpeed(30, 10)).toBe(300);
    expect(requiredMoveSpeed(40, 10)).toBe(400);
    expect(currentMoveAmp(300, 40, 10)).toBe(30);
    expect(moveSpeedDeficit(300, 300)).toBeNull();
    expect(moveSpeedDeficit(300, 400)).toBe(100);
  });
});

describe('Kills per Hour Calculator', () => {
  it('starts with the two records needed for a rate', () => {
    expect(createInitialKillRecords()).toEqual([emptyKillRecord(), emptyKillRecord()]);
  });

  it('restores a partially filled older record while trimming unused trailing rows', () => {
    const partial = { ...emptyKillRecord(), kills: 0 };
    const saved = [emptyKillRecord(), emptyKillRecord(), partial, emptyKillRecord()];
    const calculator = { ...KillsCalculator.methods };

    calculator.loadKillsRecords({ getItem: () => JSON.stringify(saved) });

    expect(calculator.killsRecords).toEqual(saved.slice(0, 3));
  });

  it('calculates kills per hour between consecutive valid records', () => {
    const rows = recalculateKPHs([
      { month: 12, day: 1, hour: 10, minute: 0, kills: 1000, kph: null },
      { month: 12, day: 1, hour: 12, minute: 30, kills: 6000, kph: null },
    ]);
    expect(rows[0].kph).toBeNull();
    expect(rows[1].kph).toBe(2000);
  });

  it('keeps the last complete record when blank rows follow it', () => {
    const calculator = {
      ...KillsCalculator.methods,
      killsRecords: [
        { month: 12, day: 1, hour: 10, minute: 0, kills: 1000, kph: null },
        { month: 12, day: 1, hour: 12, minute: 0, kills: 4000, kph: 1500 },
        emptyKillRecord(),
        emptyKillRecord(),
      ],
    };

    calculator.resetExcludingLastKillsRecord();

    expect(calculator.killsRecords).toEqual([
      { month: 12, day: 1, hour: 12, minute: 0, kills: 4000, kph: null },
      emptyKillRecord(),
    ]);
  });

  it('preserves partial records when none are complete', () => {
    const records = [{ ...emptyKillRecord(), month: 12, day: 1, kills: 4000 }];
    const calculator = { ...KillsCalculator.methods, killsRecords: records };

    calculator.resetExcludingLastKillsRecord();

    expect(calculator.killsRecords).toEqual([
      { month: 12, day: 1, hour: null, minute: null, kills: 4000, kph: null },
    ]);
  });
});

describe('Relic Calculator & Storage', () => {
  it('computes default weekly income and deterministic Monte Carlo estimate', () => {
    const rows = weeklyIncome(DEFAULT_SETTINGS);
    const total = rows.reduce((s, r) => s + r[1], 0);
    expect(total).toBe(837);

    const state = normalizeState(null, relics.map(r => r.storageKey));
    expect(state.owned).toHaveLength(30);
    const sim = estimateRandom(state.owned);
    expect(sim.mean).toBeGreaterThan(0);
    expect(sim.low).toBeLessThanOrEqual(sim.mean);
    expect(sim.high).toBeGreaterThanOrEqual(sim.mean);
    expect(daysNeeded(0, 0, 100)).toBe(0);
    expect(daysNeeded(100, 0, 0)).toBeNull();
    expect(MAX_COPIES).toBe(271);
  });
});

describe('Formation Share Codec', () => {
  it('roundtrips UTF-8 Korean unit names and jobs in EHT1 format', () => {
    const slots = new Array(16).fill(null);
    slots[0] = { name: '아군1', job: '오포지터' };
    slots[15] = { name: '탱커', job: '배틀커맨더' };
    const code = encodeFormationSide(slots);
    expect(code.startsWith('EHT1:')).toBe(true);
    const decoded = decodeFormationSide(code);
    expect(decoded[0]).toEqual({ name: '아군1', job: '오포지터' });
    expect(decoded[15]).toEqual({ name: '탱커', job: '배틀커맨더' });
    expect(decoded[1]).toBeNull();
  });
});
