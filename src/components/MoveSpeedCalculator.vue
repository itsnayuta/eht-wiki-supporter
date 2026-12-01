<template>
  <div class="move-calculator">
    <h1>{{ t.move.title }}</h1>
    <div class="move-summary">
      <span>Tổng tốc độ di chuyển tăng thêm</span>
      <output aria-live="polite">{{ totalMoveSpeed }}%</output>
    </div>

    <form class="move-controls" @submit.prevent>
      <label class="move-field">
        <span>{{ t.move.hunterRank }} (%)</span>
        <select v-model.number="moveBuffs.hunterRank">
          <option value="0">{{ t.move.ranks.none }}</option>
          <option value="10">{{ t.move.ranks.H }}</option>
          <option value="20">{{ t.move.ranks.L }}</option>
          <option value="30">{{ t.move.ranks.U }}</option>
        </select>
      </label>
      <div class="move-field move-slider-field">
        <label for="move-building">Công trình thị trấn <small>(0–50%)</small></label>
        <div class="move-slider">
          <input type="range" min="0" max="50" aria-label="Thanh trượt công trình thị trấn (%)" v-model.number="moveBuffs.building" />
          <input id="move-building" type="number" inputmode="numeric" min="0" max="50" v-model.number="moveBuffs.building" />
        </div>
      </div>
      <label v-for="{ key, label, value } in toggleBuffs" :key="key" class="move-field">
        <span>{{ label }}</span>
        <select v-model.number="moveBuffs[key]">
          <option value="0">{{ t.common.notApplied }}</option>
          <option :value="value">{{ t.common.applied }} (+{{ value }}%)</option>
        </select>
      </label>
      <div class="move-field move-slider-field">
        <label for="move-secret">Bí pháp <small>(0–15%)</small></label>
        <div class="move-slider">
          <input type="range" min="0" max="15" aria-label="Thanh trượt bí pháp (%)" v-model.number="moveBuffs.secret" />
          <input id="move-secret" type="number" inputmode="numeric" min="0" max="15" v-model.number="moveBuffs.secret" />
        </div>
      </div>
      <label class="move-field">
        <span>{{ t.move.rune }} (%)</span>
        <input type="number" inputmode="decimal" v-model.number="moveBuffs.rune" :placeholder="t.common.inputPlaceholder" />
      </label>
      <label class="move-field">
        <span>{{ t.move.equipmentTotal }} (%)</span>
        <input type="number" inputmode="decimal" v-model.number="moveBuffs.equipmentTotal" :placeholder="t.common.inputPlaceholder" />
      </label>
      <label class="move-field">
        <span>{{ t.move.horseshoe }}</span>
        <select v-model.number="moveBuffs.horseshoe">
          <option value="0">{{ t.common.none }}</option>
          <option value="15">Hạng B (+15%)</option>
          <option value="30">Hạng A (+30%)</option>
          <option value="45">Hạng S (+45%)</option>
        </select>
      </label>
      <label class="move-field">
        <span>{{ t.move.personality }} (%)</span>
        <select v-model.number="moveBuffs.personality">
          <option value="0">{{ t.common.none }}</option>
          <option value="10">{{ t.move.personalitySwift }}</option>
          <option value="7">{{ t.move.personalityHeroic }}</option>
        </select>
      </label>
    </form>

    <h2>{{ t.move.reqTitle }}</h2>
    <div class="move-requirements">
      <table v-for="{ maxAmp, label } in shoeVariants" :key="maxAmp">
        <caption>{{ label }}</caption>
        <thead>
          <tr>
            <th scope="col">{{ t.move.reqRate }}</th>
            <th scope="col">Mốc tốc chạy</th>
            <th scope="col">{{ t.move.deficitCol }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="rate in requirementRates" :key="rate">
            <th scope="row">{{ rate }}%</th>
            <td>{{ requiredSpeed(maxAmp, rate) }}%</td>
            <td>
              <span v-if="isMet(requiredSpeed(maxAmp, rate))" class="met">{{ t.move.met }}</span>
              <span v-else>{{ deficitText(requiredSpeed(maxAmp, rate)) }}%</span>
              <small>({{ currentAmp(maxAmp, rate) }}%)</small>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script>
import { VI_TEXT } from '../i18n/translations';
import {
  sumMoveSpeed,
  requiredMoveSpeed,
  currentMoveAmp,
  moveSpeedDeficit,
} from '../utils/moveSpeed';

export default {
  name: 'MoveSpeedCalculator',
  data() {
    return {
      t: VI_TEXT,
      moveBuffs: {
        hunterRank: 0,
        building: 0,
        clothes: 40,
        wings: 0,
        seal: 20,
        riding: 30,
        secret: 0,
        rune: 0,
        equipmentTotal: 0,
        horseshoe: 0,
        personality: 0,
        frozenSoul: 0,
        greatDemon: 0,
      },
      toggleBuffs: [
        { key: 'clothes', label: VI_TEXT.move.clothes, value: 40 },
        { key: 'wings', label: VI_TEXT.move.wings, value: 20 },
        { key: 'seal', label: VI_TEXT.move.seal, value: 20 },
        { key: 'riding', label: VI_TEXT.move.riding, value: 30 },
        { key: 'frozenSoul', label: 'Linh Hồn Băng Giá (Cung Băng Giá)', value: 80 },
        { key: 'greatDemon', label: 'Vũ khí Đại Ác Ma', value: 200 },
      ],
      shoeVariants: [
        { label: VI_TEXT.move.galeNote, maxAmp: 30 },
        { label: VI_TEXT.move.trueGaleNote, maxAmp: 40 },
      ],
      requirementRates: [3, 4, 5, 6, 7, 8, 9, 10],
    };
  },
  computed: {
    totalMoveSpeed() {
      return sumMoveSpeed(this.moveBuffs);
    },
  },
  methods: {
    requiredSpeed(maxAmp, rate) {
      return requiredMoveSpeed(maxAmp, rate);
    },
    currentAmp(maxAmp, rate) {
      return currentMoveAmp(this.totalMoveSpeed, maxAmp, rate);
    },
    deficitText(required) {
      return moveSpeedDeficit(this.totalMoveSpeed, required);
    },
    isMet(required) {
      return this.totalMoveSpeed >= required;
    },
  },
};
</script>

<style scoped>
.move-summary {
  position: sticky;
  top: 12px;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 4px 12px;
  margin-bottom: 24px;
  padding: 12px 16px;
  border: 1px solid var(--eht-border);
  border-radius: 10px;
  background: var(--eht-gold-soft);
  font-weight: 600;
}

.move-summary output {
  color: var(--eht-gold-ink);
  font-size: 1.5rem;
  font-weight: 750;
  font-variant-numeric: tabular-nums;
  line-height: 1.25;
}

.move-controls {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
  gap: 14px;
  margin-bottom: 24px;
}

.move-field {
  display: grid;
  min-width: 0;
  gap: 5px;
  align-content: space-between;
  font-size: 0.875rem;
  font-weight: 600;
}

.move-field :is(input, select) {
  min-width: 0;
  width: 100%;
}

@media (max-width: 1020px) {
  .move-summary {
    top: 70px;
  }

  .move-field :is(input, select) {
    scroll-margin-block-start: 150px;
  }
}

@media (min-width: 375px) and (max-width: 600px) {
  .move-controls {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .move-slider-field {
    grid-column: 1 / -1;
  }
}

@media (max-height: 520px) {
  .move-summary {
    position: static;
  }
}

.move-field small {
  color: var(--eht-ink-muted);
  font-size: inherit;
  font-weight: 400;
}

.move-slider {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 4.5rem;
  align-items: center;
  gap: 12px;
}

.move-slider input[type="range"] {
  margin: 0;
}

.move-requirements {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
  gap: 16px;
}

.move-requirements table {
  width: 100%;
  table-layout: fixed;
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
}

.move-requirements caption {
  padding: 0 0 8px;
  text-align: left;
  font-weight: 650;
}

.move-requirements :is(th, td) {
  padding: 8px 5px;
  overflow-wrap: break-word;
}

.move-requirements th:first-child {
  width: 23%;
}

.move-requirements td small {
  display: block;
  color: var(--eht-ink-muted);
  font-size: inherit;
}

.move-requirements .met {
  color: var(--eht-emerald-ink);
  font-weight: 700;
}
</style>
