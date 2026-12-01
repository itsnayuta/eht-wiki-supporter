<template>
  <div>
    <h3>{{ t.move.title }}</h3>
    <table class="move-speed-table">
      <tbody>
        <tr>
          <td>{{ t.move.hunterRank }}</td>
          <td>
            <select aria-label="Buff Bậc Thợ Săn" v-model.number="moveBuffs.hunterRank">
              <option value="0">{{ t.move.ranks.none }}</option>
              <option value="10">{{ t.move.ranks.H }}</option>
              <option value="20">{{ t.move.ranks.L }}</option>
              <option value="30">{{ t.move.ranks.U }}</option>
            </select>
          </td>
        </tr>
        <tr>
          <td>{{ t.move.building }}</td>
          <td class="slider-cell">
            <input type="range" min="0" max="50" step="1" aria-label="Công trình thị trấn" v-model.number="moveBuffs.building" />
            <input type="number" min="0" max="50" aria-label="Giá trị công trình" v-model.number="moveBuffs.building" class="slider-input" />
          </td>
        </tr>
        <tr>
          <td>{{ t.move.clothes }}</td>
          <td>
            <select aria-label="Ngoại trang Áo" v-model.number="moveBuffs.clothes">
              <option value="0">{{ t.common.notApplied }}</option>
              <option value="40">{{ t.common.applied }}</option>
            </select>
          </td>
        </tr>
        <tr>
          <td>{{ t.move.wings }}</td>
          <td>
            <select aria-label="Ngoại trang Cánh" v-model.number="moveBuffs.wings">
              <option value="0">{{ t.common.notApplied }}</option>
              <option value="20">{{ t.common.applied }}</option>
            </select>
          </td>
        </tr>
        <tr>
          <td>{{ t.move.seal }}</td>
          <td>
            <select aria-label="Ấn ký" v-model.number="moveBuffs.seal">
              <option value="0">{{ t.common.notApplied }}</option>
              <option value="20">{{ t.common.applied }}</option>
            </select>
          </td>
        </tr>
        <tr>
          <td>{{ t.move.riding }}</td>
          <td>
            <select aria-label="Thú cưỡi" v-model.number="moveBuffs.riding">
              <option value="0">{{ t.common.notApplied }}</option>
              <option value="30">{{ t.common.applied }}</option>
            </select>
          </td>
        </tr>
        <tr>
          <td>{{ t.move.secret }}</td>
          <td class="slider-cell">
            <input type="range" min="0" max="15" step="1" aria-label="Bí pháp tốc chạy" v-model.number="moveBuffs.secret" />
            <input type="number" min="0" max="15" aria-label="Giá trị bí pháp" v-model.number="moveBuffs.secret" class="slider-input" />
          </td>
        </tr>
        <tr>
          <td>{{ t.move.rune }}</td>
          <td>
            <input type="number" aria-label="Đá bổ trợ tốc chạy" v-model.number="moveBuffs.rune" :placeholder="t.common.inputPlaceholder" class="full-width-input" />
          </td>
        </tr>
        <tr>
          <td>{{ t.move.equipmentTotal }}</td>
          <td>
            <input type="number" aria-label="Tổng tốc chạy trang bị" v-model.number="moveBuffs.equipmentTotal" :placeholder="t.common.inputPlaceholder" class="full-width-input" />
          </td>
        </tr>
        <tr>
          <td>{{ t.move.horseshoe }}</td>
          <td>
            <select aria-label="Móng sắt thú cưỡi" v-model.number="moveBuffs.horseshoe">
              <option value="0">{{ t.common.none }}</option>
              <option value="15">Hạng B (+15)</option>
              <option value="30">Hạng A (+30)</option>
              <option value="45">Hạng S (+45)</option>
            </select>
          </td>
        </tr>
        <tr>
          <td>{{ t.move.personality }}</td>
          <td>
            <select aria-label="Tính cách tốc chạy" v-model.number="moveBuffs.personality">
              <option value="0">{{ t.common.none }}</option>
              <option value="10">{{ t.move.personalitySwift }}</option>
              <option value="7">{{ t.move.personalityHeroic }}</option>
            </select>
          </td>
        </tr>
        <tr>
          <td>{{ t.move.frozenSoul }}</td>
          <td>
            <select aria-label="Linh hồn băng giá" v-model.number="moveBuffs.frozenSoul">
              <option value="0">{{ t.common.notApplied }}</option>
              <option value="80">{{ t.common.applied }}</option>
            </select>
          </td>
        </tr>
        <tr>
          <td>{{ t.move.greatDemon }}</td>
          <td>
            <select aria-label="Vũ khí Đại Ác Ma" v-model.number="moveBuffs.greatDemon">
              <option value="0">{{ t.common.notApplied }}</option>
              <option value="200">{{ t.common.applied }}</option>
            </select>
          </td>
        </tr>
      </tbody>
    </table>

    <div class="move-speed-results">
      <h4>{{ t.move.resultTitle }}</h4>
      <div class="result-item">
        <span class="label">{{ t.move.totalLabel }}</span>
        <span class="value">{{ totalMoveSpeed }}%</span>
      </div>
      <div class="result-item result-note">
        <span class="label">{{ t.move.galeNote }}</span>
      </div>
      <div class="result-item result-note">
        <span class="label">{{ t.move.trueGaleNote }}</span>
      </div>
    </div>

    <div class="requirement-table-container">
      <h4>{{ t.move.reqTitle }}</h4>
      <table>
        <thead>
          <tr>
            <th>{{ t.move.reqRate }}</th>
            <th>{{ t.move.reqGale }}</th>
            <th>{{ t.move.deficitCol }}</th>
            <th>{{ t.move.reqTrueGale }}</th>
            <th>{{ t.move.deficitCol }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="rate in requirementRates" :key="rate">
            <td>{{ rate }}%</td>
            <td>{{ requiredSpeed(30, rate) }}</td>
            <td :class="{ met: isMet(requiredSpeed(30, rate)) }">
              {{ deficitText(requiredSpeed(30, rate)) }} ({{ currentAmp(30, rate) }}%)
            </td>
            <td>{{ requiredSpeed(40, rate) }}</td>
            <td :class="{ met: isMet(requiredSpeed(40, rate)) }">
              {{ deficitText(requiredSpeed(40, rate)) }} ({{ currentAmp(40, rate) }}%)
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
      const d = moveSpeedDeficit(this.totalMoveSpeed, required);
      if (d === null) return this.t.move.met;
      return d;
    },
    isMet(required) {
      if (required === 'N/A') return false;
      return this.totalMoveSpeed >= required;
    },
  },
};
</script>

<style scoped>
.move-speed-table {
  margin-top: 12px;
}

.move-speed-table td:first-child {
  width: 50%;
  text-align: left;
  padding-left: 14px;
  font-weight: 600;
}

.slider-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.slider-cell input[type="range"] {
  flex-grow: 1;
}

.slider-cell .slider-input {
  width: 72px;
}

.full-width-input {
  width: 100%;
}

.move-speed-results {
  margin-top: 24px;
  padding: 18px 20px;
  border: 1px solid var(--eht-gold);
  border-radius: 10px;
  background-color: var(--eht-gold-soft);
}

.move-speed-results h4 {
  margin-top: 0;
}

.move-speed-results .result-item {
  display: flex;
  justify-content: space-between;
  padding: 6px 0;
  font-size: 16px;
}

.move-speed-results .result-item .label {
  font-weight: 700;
  color: var(--eht-ink);
}

.move-speed-results .result-item .value {
  color: var(--eht-gold-ink);
  font-size: 20px;
  font-weight: 800;
}

.move-speed-results .result-item.result-note .label {
  font-weight: 500;
  font-size: 14px;
  color: var(--eht-ink-muted);
}

.requirement-table-container {
  margin-top: 24px;
  overflow-x: auto;
}

.requirement-table-container td.met {
  color: var(--eht-emerald-ink);
  font-weight: 700;
}
</style>
