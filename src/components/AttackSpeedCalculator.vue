<template>
  <div class="attack-calculator">
    <h1>{{ t.attack.title }}</h1>

    <form @submit.prevent>
      <fieldset class="attack-section">
        <legend>Thợ săn</legend>
        <div class="weapon-fields">
          <label class="attack-field">
            <span>{{ t.attack.headers[0] }}</span>
            <select v-model.number="job" @change="changeJob">
              <option disabled value="">{{ t.common.select }}</option>
              <option v-for="(label, idx) in t.attack.jobs" :key="idx" :value="idx">{{ label }}</option>
            </select>
          </label>
          <div class="attack-field">
            <label for="aspd-weapon">{{ t.attack.headers[1] }}</label>
            <select id="aspd-weapon" v-model.number="weapon_speed" :disabled="job === ''" :aria-describedby="selectedWeapon ? 'aspd-weapon-detail' : undefined" @change="recalcRequired">
              <option disabled value="">{{ job === '' ? t.attack.selectJobFirst : t.common.select }}</option>
              <option v-for="opt in weaponOptions" :key="opt.value" :value="opt.value">
                {{ opt.value }} giây · {{ opt.labelKey === 'ancient' ? 'Cổ Đại trở lên' : 'Đấu Trường / Boss' }}
              </option>
            </select>
            <small v-if="selectedWeapon" id="aspd-weapon-detail">{{ t.attack.weaponTypes[selectedWeapon.labelKey] }}</small>
          </div>
        </div>
      </fieldset>

      <fieldset class="attack-section">
        <legend>Kết quả</legend>
        <p class="attack-hint">Sửa một ô để tính lại giá trị ở ô còn lại.</p>
        <div class="attack-results">
          <div class="attack-field attack-result">
            <label for="aspd-final">Tốc đánh cuối mục tiêu</label>
            <div class="attack-value">
              <input id="aspd-final" v-model.number="final_speed" type="number" inputmode="decimal" min="0.25" max="3" step="0.001" placeholder="—" aria-describedby="aspd-final-unit" @input="recalcRequired" />
              <span id="aspd-final-unit">giây/đòn</span>
            </div>
          </div>
          <div class="attack-field attack-result">
            <label for="aspd-equip">Tốc đánh từ đá bổ trợ và trang bị</label>
            <div class="attack-value">
              <input id="aspd-equip" v-model.number="equip_speed" type="number" inputmode="decimal" min="0" max="100" step="0.001" placeholder="—" aria-describedby="aspd-equip-unit" @input="recalcFinal" />
              <span id="aspd-equip-unit">%</span>
            </div>
          </div>
        </div>
        <button type="button" class="formula-trigger" aria-haspopup="dialog" @click="$refs.formulaDialog.showModal()">
          {{ t.attack.formulaBtn }}
        </button>
      </fieldset>

      <fieldset class="attack-section">
        <legend>Chỉ số và hiệu ứng</legend>
        <div class="attack-fields">
          <label class="attack-field">
            <span>{{ t.attack.headers[2] }}</span>
            <select v-model.number="stat" @change="recalcRequired">
              <option disabled value="">{{ t.common.select }}</option>
              <option value="0">{{ t.attack.stats[0] }}</option>
              <option value="0.1">{{ t.attack.stats[1] }}</option>
              <option value="0.2">{{ t.attack.stats[2] }}</option>
              <option value="0.3">{{ t.attack.stats[3] }}</option>
            </select>
          </label>
          <label class="attack-field">
            <span>{{ t.attack.headers[3] }}</span>
            <select v-model.number="personality" @change="recalcRequired">
              <option disabled value="">{{ t.common.select }}</option>
              <option value="0">{{ t.attack.personalities.none }}</option>
              <option value="-0.1">{{ t.attack.personalities.slow }}</option>
              <option value="0.07">{{ t.attack.personalities.heroic }}</option>
              <option value="0.1">{{ t.attack.personalities.swift }}</option>
            </select>
          </label>
          <label class="attack-field">
            <span>{{ t.attack.headers[4] }} (%)</span>
            <input v-model.number="secret" type="number" inputmode="decimal" min="0" max="10" step="0.1" placeholder="0–10" @input="recalcRequired" />
          </label>
          <label class="attack-field">
            <span>{{ t.attack.headers[5] }} (%)</span>
            <input v-model.number="union_speed" type="number" inputmode="numeric" min="0" max="5" placeholder="0–5" @input="recalcRequired" />
          </label>
          <label class="attack-field">
            <span>{{ t.attack.headers[6] }}</span>
            <select v-model.number="pet_equipment" @change="recalcRequired">
              <option disabled value="">{{ t.common.select }}</option>
              <option value="0">{{ t.common.none }}</option>
              <option value="6">Hạng B (6%)</option>
              <option value="9">Hạng A (9%)</option>
              <option value="12">Hạng S (12%)</option>
            </select>
          </label>
          <label class="attack-field">
            <span>{{ t.attack.headers[7] }}</span>
            <select v-model.number="quicken" @change="recalcRequired">
              <option disabled value="">{{ t.common.select }}</option>
              <option value="1">Lv.0</option>
              <option value="1.1">Lv.1</option>
              <option value="1.2">Lv.2</option>
              <option value="1.3">Lv.3</option>
              <option value="1.4">Lv.4</option>
              <option value="1.5">Lv.5</option>
            </select>
          </label>
          <label class="attack-field">
            <span>{{ t.attack.headers[8] }}</span>
            <select v-model.number="fury" @change="recalcRequired">
              <option disabled value="">{{ t.common.select }}</option>
              <option value="1">Lv.0</option>
              <option value="2.38">Lv.1</option>
              <option value="4">Lv.10</option>
              <option value="4.18">Lv.11</option>
              <option value="4.36">Lv.12</option>
              <option value="4.54">Lv.13</option>
            </select>
          </label>
        </div>
      </fieldset>
    </form>

    <h2>{{ t.common.noteHeading }}</h2>
    <ol>
      <li>Khi gắn Đá Kỹ Năng Cuồng Nộ Lv.1, 2, 3 trên vũ khí, hãy chọn tương ứng Cuồng nộ Lv.11, 12, 13.</li>
      <li>Mục tiêu mặc định là 0.25 giây/đòn, mốc tốc đánh nhanh nhất trong game.</li>
      <li>Kết quả hiển thị đến ba chữ số thập phân. Nếu kết quả yêu cầu 82.955%, trong game cần đạt tối thiểu 83%.</li>
      <li>Nếu tốc đánh cuối là 0.255 giây/đòn, game hiển thị 0.25 nhưng vẫn tính DPS theo 0.255.</li>
    </ol>

    <dialog ref="formulaDialog" class="formula-dialog" aria-labelledby="aspd-formula-title" @click.self="$refs.formulaDialog.close()">
      <div class="formula-content">
        <h2 id="aspd-formula-title">{{ t.attack.formulaTitle }}</h2>
        <p>{{ t.attack.formulaText }}</p>
        <p v-if="weapon_speed !== '' && final_speed !== '' && equip_speed !== ''">
          {{ final_speed }} = {{ weapon_speed }} × (1 − {{ Number(stat) }} − {{ Number(personality) }} − {{ secret / 100 }} −
          {{ union_speed / 100 }} − {{ pet_equipment / 100 }} − {{ equip_speed / 100 }}) ÷ (1 +
          {{ Number((fury - 1).toFixed(2)) }} + {{ Number((quicken - 1).toFixed(2)) }})
        </p>
        <form method="dialog">
          <button type="submit" autofocus>{{ t.common.closeMenu }}</button>
        </form>
      </div>
    </dialog>
  </div>
</template>

<script>
import { VI_TEXT } from '../i18n/translations';
import {
  JOB_DEFAULTS,
  WEAPON_SPEED_OPTIONS,
  computeRequiredEquipSpeed,
  computeFinalSpeed,
} from '../utils/attackSpeed';

export default {
  name: 'AttackSpeedCalculator',
  data() {
    return {
      job: '',
      weapon_speed: '',
      stat: '',
      personality: '',
      secret: '',
      union_speed: '',
      quicken: '',
      fury: '',
      equip_speed: '',
      final_speed: '',
      pet_equipment: '',
      t: VI_TEXT,
    };
  },
  computed: {
    weaponOptions() {
      return WEAPON_SPEED_OPTIONS[this.job] || [];
    },
    selectedWeapon() {
      return this.weaponOptions.find(option => option.value === this.weapon_speed);
    },
  },
  methods: {
    changeJob() {
      const defaults = JOB_DEFAULTS[this.job];
      if (!defaults) return;
      this.weapon_speed = defaults.weapon_speed;
      this.quicken = defaults.quicken;
      this.fury = defaults.fury;
      this.final_speed = defaults.final_speed;
      this.pet_equipment = defaults.pet_equipment;
      this.recalcRequired();
    },
    recalcRequired() {
      this.equip_speed = computeRequiredEquipSpeed(this);
    },
    recalcFinal() {
      this.final_speed = computeFinalSpeed(this);
    },
  },
};
</script>

<style scoped>
.attack-section {
  min-inline-size: 0;
  margin: 0 0 24px;
  padding: 0;
  border: 0;
}

.attack-section legend {
  margin-bottom: 10px;
  padding: 0;
  font-weight: 700;
}

.weapon-fields,
.attack-fields,
.attack-results {
  display: grid;
  gap: 14px;
  align-items: start;
}

.weapon-fields {
  grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
}

.attack-fields {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr));
}

.attack-field {
  display: grid;
  min-width: 0;
  gap: 5px;
  align-content: start;
  font-size: 0.875rem;
  font-weight: 600;
}

.attack-field select,
.attack-field input {
  min-width: 0;
  width: 100%;
}

.attack-field small {
  color: var(--eht-ink-muted);
  font-weight: 400;
}

.attack-results {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
  align-items: stretch;
}

.attack-result {
  align-content: space-between;
  gap: 8px;
  padding: 14px;
  border: 1px solid var(--eht-border);
  border-radius: 10px;
  background: var(--eht-gold-soft);
}

.attack-result:first-child {
  background: var(--eht-emerald-soft);
}

.attack-value {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  color: var(--eht-gold-ink);
}

.attack-result:first-child .attack-value {
  color: var(--eht-emerald-ink);
}

.attack-value input[type="number"] {
  font-size: 1.125rem;
  font-weight: 700;
}

.attack-hint {
  margin: 0 0 12px;
  font-size: 0.875rem;
}

.formula-trigger {
  margin-top: 12px;
}

.attack-calculator ol {
  margin-top: 0;
}

.formula-dialog {
  width: min(35rem, calc(100% - 24px));
  max-height: calc(100dvh - 24px);
  padding: 0;
  border: 1px solid var(--eht-border-strong);
  border-radius: 12px;
  background: var(--eht-surface);
  color: var(--eht-ink);
  box-shadow: var(--eht-shadow);
}

.formula-dialog::backdrop {
  background: rgb(0 0 0 / 68%);
}

.formula-content {
  padding: clamp(16px, 4vw, 24px);
  overflow-wrap: anywhere;
}

.formula-content h2 {
  margin-top: 0;
}

@media (max-width: 520px) {
  .weapon-fields {
    grid-template-columns: minmax(0, 1fr);
  }

  .attack-result {
    padding: 10px;
  }
}

@media (min-width: 375px) and (max-width: 600px) {
  .attack-fields,
  .attack-results {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }

  .attack-fields {
    align-items: end;
  }

  .attack-value {
    grid-template-columns: minmax(0, 1fr);
    gap: 3px;
  }

  .attack-value span {
    font-size: 0.75rem;
  }
}
</style>
