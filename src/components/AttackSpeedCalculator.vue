<template>
  <div>
    <div v-if="isOpened" class="black-bg" role="dialog" aria-modal="true" @click="isOpened = false">
      <div class="white-bg" @click.stop>
        <h4>{{ t.attack.formulaTitle }}</h4>
        <p>{{ t.attack.formulaText }}</p>
        <p>
          {{ final_speed }} = {{ weapon_speed }} * (1 - {{ stat }} - {{ personality }} - {{ secret / 100 }} -
          {{ union_speed / 100 }} - {{ pet_equipment / 100 }} - {{ equip_speed / 100 }}) / (1 +
          {{ fury - 1 }} + {{ quicken - 1 }})
        </p>
        <button type="button" @click="isOpened = false">{{ t.common.closeMenu }}</button>
      </div>
    </div>

    <h3>{{ t.attack.title }}</h3>
    <div class="calc-scroll">
      <table class="attack-table">
        <thead>
          <tr>
            <th v-for="item in t.attack.headers" :key="item">{{ item }}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td :data-label="t.attack.headers[0]">
              <select :aria-label="t.attack.headers[0]" v-model.trim.number="job" @change="changeJob">
                <option disabled value="">{{ t.common.select }}</option>
                <option v-for="(label, idx) in t.attack.jobs" :key="idx" :value="idx">{{ label }}</option>
              </select>
            </td>
            <td :data-label="t.attack.headers[1]" v-show="job === ''">
              <select :aria-label="t.attack.headers[1]" disabled>
                <option>{{ t.attack.selectJobFirst }}</option>
              </select>
            </td>
            <td :data-label="t.attack.headers[1]" v-show="job !== ''">
              <select :aria-label="t.attack.headers[1]" v-model.trim.number="weapon_speed" @change="recalcRequired">
                <option disabled value="">{{ t.common.select }}</option>
                <option v-for="opt in weaponOptions" :key="opt.value" :value="opt.value">
                  {{ t.attack.weaponTypes[opt.labelKey] }} ({{ opt.value }})
                </option>
              </select>
            </td>
            <td :data-label="t.attack.headers[2]">
              <select :aria-label="t.attack.headers[2]" v-model.trim.number="stat" @change="recalcRequired">
                <option disabled value="">{{ t.common.select }}</option>
                <option value="0">{{ t.attack.stats[0] }}</option>
                <option value="0.1">{{ t.attack.stats[1] }}</option>
                <option value="0.2">{{ t.attack.stats[2] }}</option>
                <option value="0.3">{{ t.attack.stats[3] }}</option>
              </select>
            </td>
            <td :data-label="t.attack.headers[3]">
              <select :aria-label="t.attack.headers[3]" v-model.trim.number="personality" @change="recalcRequired">
                <option disabled value="">{{ t.common.select }}</option>
                <option value="0">{{ t.attack.personalities.none }}</option>
                <option value="-0.1">{{ t.attack.personalities.slow }}</option>
                <option value="0.07">{{ t.attack.personalities.heroic }}</option>
                <option value="0.1">{{ t.attack.personalities.swift }}</option>
              </select>
            </td>
            <td :data-label="t.attack.headers[4]">
              <input
                :aria-label="t.attack.headers[4]"
                v-model.trim.number="secret"
                max="10"
                min="0"
                :placeholder="t.common.inputPct"
                step="0.1"
                type="number"
                @focus="secret = ''"
                @input="recalcRequired"
              />
            </td>
            <td :data-label="t.attack.headers[5]">
              <input
                :aria-label="t.attack.headers[5]"
                v-model.trim.number="union_speed"
                max="5"
                min="0"
                :placeholder="t.common.inputPct"
                type="number"
                @focus="union_speed = ''"
                @input="recalcRequired"
              />
            </td>
            <td :data-label="t.attack.headers[6]">
              <select :aria-label="t.attack.headers[6]" v-model.trim.number="pet_equipment" @change="recalcRequired">
                <option disabled value="">{{ t.common.select }}</option>
                <option value="0">{{ t.common.none }}</option>
                <option value="6">Hạng B (6%)</option>
                <option value="9">Hạng A (9%)</option>
                <option value="12">Hạng S (12%)</option>
              </select>
            </td>
            <td :data-label="t.attack.headers[7]">
              <select :aria-label="t.attack.headers[7]" v-model.trim.number="quicken" @change="recalcRequired">
                <option disabled value="">{{ t.common.select }}</option>
                <option value="1">Lv.0</option>
                <option value="1.1">Lv.1</option>
                <option value="1.2">Lv.2</option>
                <option value="1.3">Lv.3</option>
                <option value="1.4">Lv.4</option>
                <option value="1.5">Lv.5</option>
              </select>
            </td>
            <td :data-label="t.attack.headers[8]">
              <select :aria-label="t.attack.headers[8]" v-model.trim.number="fury" @change="recalcRequired">
                <option disabled value="">{{ t.common.select }}</option>
                <option value="1">Lv.0</option>
                <option value="2.38">Lv.1</option>
                <option value="4">Lv.10</option>
                <option value="4.18">Lv.11</option>
                <option value="4.36">Lv.12</option>
                <option value="4.54">Lv.13</option>
              </select>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="equip">
      <label for="aspd-equip">{{ t.attack.equipLabel }}</label>
      <input
        id="aspd-equip"
        v-model.trim.number="equip_speed"
        max="100"
        min="0"
        :placeholder="t.common.inputPct"
        type="number"
        @input="recalcFinal"
      />
    </div>
    <div class="final">
      <label for="aspd-final">{{ t.attack.finalLabel }}</label>
      <input
        id="aspd-final"
        v-model.trim.number="final_speed"
        max="3"
        min="0.25"
        :placeholder="t.common.inputPct"
        step="0.01"
        type="number"
        @input="recalcRequired"
      />
      <br />
      <button type="button" @click="isOpened = true">{{ t.attack.formulaBtn }}</button>
    </div>

    <ol>
      <h3>{{ t.common.noteHeading }}</h3>
      <li>Chọn Hệ phái (Class) của Thợ săn trước.</li>
      <li>Chọn Vũ khí, Chỉ số Tốc đánh, Tính cách, Đặc tính Nhanh nhẹn (Quicken), Cuồng nộ (Fury) và nhập Bí pháp (Secret Tech), Bang hội.</li>
      <li>Khi gắn Đá Kỹ Năng Cuồng Nộ Lv.1, 2, 3 trên vũ khí, hãy chọn tương ứng Cuồng nộ Lv.11, 12, 13.</li>
      <li>Mặc định <span class="final_inline">Tốc đánh cuối</span> đặt ở mốc tối đa 0.25 để tính ra <span class="equip_inline">Tốc đánh Đá bổ trợ & Trang bị</span> cần thêm (bạn vẫn có thể sửa số mục tiêu).</li>
      <li>Khi nhập trực tiếp <span class="equip_inline">Tốc đánh Đá bổ trợ & Trang bị</span>, hệ thống sẽ tính ngược lại <span class="final_inline">Tốc đánh cuối</span> tương ứng.</li>
      <li>Hệ thống giữ nguyên 3 chữ số thập phân, không làm tròn để đảm bảo độ chính xác tối đa.</li>
      <li>Ví dụ: Nếu kết quả yêu cầu 82.955% thì trong game cần build đạt tối thiểu 83%.</li>
      <li>Ví dụ: Nếu tốc đánh cuối là 0.255 thì game hiển thị là 0.25 nhưng DPS thực tế vẫn tính theo 0.255.</li>
    </ol>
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
      isOpened: false,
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
  mounted() {
    window.addEventListener('keydown', this.onKeyDown);
  },
  beforeUnmount() {
    window.removeEventListener('keydown', this.onKeyDown);
  },
  computed: {
    weaponOptions() {
      return WEAPON_SPEED_OPTIONS[this.job] || [];
    },
  },
  methods: {
    onKeyDown(e) {
      if (e.key === 'Escape' && this.isOpened) {
        this.isOpened = false;
      }
    },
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
.calc-scroll {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.attack-table {
  min-width: 540px;
}

.attack-table th {
  word-break: keep-all;
  font-size: 13px;
  padding: 8px 4px;
}

.final_inline {
  font-weight: 700;
  color: var(--eht-emerald-ink);
}

.equip_inline {
  font-weight: 700;
  color: var(--eht-gold-ink);
}

@media (max-width: 600px) {
  .attack-table tbody tr {
    display: contents;
  }
}
</style>
