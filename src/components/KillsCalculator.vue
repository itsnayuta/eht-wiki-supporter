<template>
  <div class="kills-calculator">
    <h1>{{ t.kills.title }}</h1>
    <div class="kills-actions">
      <button ref="fillNowButton" type="button" class="kills-now" @click="fillCurrentTime">{{ t.kills.fillNow }}</button>
      <button type="button" @click="addKillsRecord">{{ t.kills.addRow }}</button>
    </div>
    <p class="kills-status" role="status">
      <template v-if="latestRate !== null">Tốc độ gần nhất <strong>{{ latestRate.toLocaleString('vi-VN') }} kill/giờ</strong></template>
      <template v-else>{{ hasCompleteRecord ? 'Nhập đủ hai mốc liên tiếp để tính Kill / Giờ.' : 'Nhập thời gian và tổng số quái của Trưởng làng để ghi mốc đầu tiên.' }}</template>
    </p>

    <fieldset v-for="(record, index) in killsRecords" :id="'kills-record-' + index" :key="index" class="kills-record" tabindex="-1">
      <legend>Mốc {{ index + 1 }}</legend>
      <div class="kills-record-grid">
        <div class="kills-time">
          <label v-for="{ key, label, min, max } in timeFields" :key="key" class="kills-field">
            <span>{{ label }}</span>
            <input v-model.number="record[key]" type="number" inputmode="numeric" :min="min" :max="max" />
          </label>
        </div>
        <div class="kills-counts">
          <label class="kills-field">
            <span>{{ t.kills.headers[4] }}</span>
            <input v-model.number="record.kills" type="number" inputmode="numeric" min="0" />
          </label>
          <div class="kills-field kills-rate">
            <span :id="'kills-rate-' + index">{{ t.kills.headers[5] }}</span>
            <output :aria-labelledby="'kills-rate-' + index" :class="{ 'has-rate': record.kph !== null }">{{ record.kph ?? '—' }}</output>
          </div>
        </div>
      </div>
    </fieldset>

    <div class="kills-actions kills-management">
      <button type="button" :disabled="!hasCompleteRecord" @click="openResetDialog(true)">{{ t.kills.resetKeepLast }}</button>
      <button type="button" class="kills-clear" :disabled="!hasRecordData" @click="openResetDialog(false)">{{ t.kills.resetAll }}</button>
    </div>

    <h2>{{ t.common.guideHeading }}</h2>
    <ol class="kills-guide">
      <li>Ghi tổng số quái của Trưởng làng tại mỗi mốc thời gian.</li>
      <li><strong>{{ t.kills.fillNow }}</strong> điền thời gian vào mốc tiếp theo còn trống hoặc tạo mốc mới nếu cần.</li>
      <li><strong>Kill / Giờ</strong> được tính theo chênh lệch tổng số quái và thời gian giữa hai mốc liên tiếp.</li>
    </ol>

    <dialog ref="resetDialog" class="kills-reset-dialog" aria-labelledby="kills-reset-title" aria-describedby="kills-reset-detail">
      <h2 id="kills-reset-title">{{ keepLast ? t.kills.resetKeepLast : t.kills.resetAll }}?</h2>
      <p id="kills-reset-detail">
        {{ keepLast
          ? 'Mốc đầy đủ cuối cùng sẽ được chuyển lên đầu. Các mốc khác sẽ bị xóa.'
          : 'Mọi mốc thời gian và số quái đã nhập sẽ bị xóa.' }}
      </p>
      <form method="dialog" class="kills-actions">
        <button type="submit" autofocus>Hủy</button>
        <button type="button" class="kills-clear" @click="confirmReset">
          {{ keepLast ? 'Giữ mốc cuối' : 'Xóa toàn bộ' }}
        </button>
      </form>
    </dialog>
  </div>
</template>

<script>
import { VI_TEXT } from '../i18n/translations';
import {
  emptyKillRecord,
  createInitialKillRecords,
  hasKillRecordInput,
  isCompleteKillRecord,
  recalculateKPHs,
} from '../utils/killsCalculator';

const STORAGE_KEY = 'killsPerHourRecords';

export default {
  name: 'KillsCalculator',
  data() {
    return {
      t: VI_TEXT,
      killsRecords: createInitialKillRecords(),
      keepLast: false,
      timeFields: [
        { key: 'month', label: 'Tháng', min: 1, max: 12 },
        { key: 'day', label: 'Ngày', min: 1, max: 31 },
        { key: 'hour', label: 'Giờ', min: 0, max: 23 },
        { key: 'minute', label: 'Phút', min: 0, max: 59 },
      ],
    };
  },
  computed: {
    hasCompleteRecord() {
      return this.killsRecords.some(isCompleteKillRecord);
    },
    latestRate() {
      return this.killsRecords.reduceRight((rate, record) => rate ?? record.kph, null);
    },
    hasRecordData() {
      return this.killsRecords.some(hasKillRecordInput);
    },
  },
  mounted() {
    this.loadKillsRecords();
  },
  watch: {
    killsRecords: {
      deep: true,
      handler(val) {
        this.saveKillsRecords();
        const updated = recalculateKPHs(val);
        updated.forEach((row, idx) => {
          if (this.killsRecords[idx].kph !== row.kph) {
            this.killsRecords[idx].kph = row.kph;
          }
        });
      },
    },
  },
  methods: {
    addKillsRecord() {
      this.killsRecords.push(emptyKillRecord());
      this.revealRecord(this.killsRecords.length - 1);
    },
    fillCurrentTime() {
      let targetRecord = this.killsRecords.find(record =>
        [record.month, record.day, record.hour, record.minute].every(v => v === null || v === '')
      );
      if (!targetRecord) {
        this.addKillsRecord();
        targetRecord = this.killsRecords[this.killsRecords.length - 1];
      } else {
        this.revealRecord(this.killsRecords.indexOf(targetRecord));
      }
      const now = new Date();
      targetRecord.month = now.getMonth() + 1;
      targetRecord.day = now.getDate();
      targetRecord.hour = now.getHours();
      targetRecord.minute = now.getMinutes();
    },
    revealRecord(index) {
      this.$nextTick(() => {
        const record = this.$el.querySelector('#kills-record-' + index);
        record?.focus({ preventScroll: true });
        record?.scrollIntoView({ block: 'nearest' });
      });
    },
    async openResetDialog(keepLast) {
      this.keepLast = keepLast;
      await this.$nextTick();
      this.$refs.resetDialog.showModal();
    },
    confirmReset() {
      this.$refs.resetDialog.close();
      if (this.keepLast) {
        this.resetExcludingLastKillsRecord();
      } else {
        this.resetKillsRecords();
        this.$refs.fillNowButton.focus();
      }
    },
    resetKillsRecords() {
      this.killsRecords = createInitialKillRecords();
    },
    resetExcludingLastKillsRecord() {
      const lastRecord = this.killsRecords.slice().reverse().find(isCompleteKillRecord);
      if (!lastRecord) return;
      const records = createInitialKillRecords();
      records[0] = { ...lastRecord, kph: null };
      this.killsRecords = records;
    },
    saveKillsRecords() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.killsRecords));
      } catch {
        // Ignore storage errors
      }
    },
    loadKillsRecords(storage) {
      const initial = createInitialKillRecords();
      let records = initial;
      try {
        const parsed = JSON.parse((storage ?? window.localStorage).getItem(STORAGE_KEY));
        if (Array.isArray(parsed)) records = parsed;
      } catch {
        // Fall back to the two empty records.
      }
      const usedLength = records.reduce((length, record, index) => (
        hasKillRecordInput(record) ? index + 1 : length
      ), 0);
      const length = Math.max(initial.length, usedLength);
      this.killsRecords = recalculateKPHs(
        Array.from({ length }, (_, index) => ({ ...emptyKillRecord(), ...records[index] }))
      );
    },
  },
};
</script>

<style scoped>
.kills-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.kills-actions button {
  max-width: 100%;
}

.kills-actions .kills-now {
  border-color: var(--eht-gold);
  background: var(--eht-gold-soft);
  color: var(--eht-gold-ink);
}

.kills-status {
  margin: 12px 0 0;
  font-size: 0.875rem;
}

.kills-status strong {
  color: var(--eht-emerald-ink);
  font-variant-numeric: tabular-nums;
}

.kills-record {
  min-inline-size: 0;
  margin: 12px 0 0;
  padding: 6px 12px 12px;
  border: 1px solid var(--eht-border);
  border-radius: 10px;
  background: var(--eht-surface-2);
}

.kills-record:focus {
  border-color: var(--eht-gold);
  outline: none;
}

.kills-record legend {
  padding: 0 5px;
  color: var(--eht-ink);
  font-size: 0.875rem;
  font-weight: 650;
}

.kills-record-grid,
.kills-time,
.kills-counts {
  display: grid;
  min-width: 0;
  gap: 8px;
}

.kills-record-grid {
  grid-template-columns: minmax(0, 4fr) minmax(0, 3fr);
}

.kills-time {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.kills-counts {
  grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
}

.kills-field {
  display: grid;
  align-content: space-between;
  min-width: 0;
  gap: 4px;
  color: var(--eht-ink-muted);
  font-size: 0.8125rem;
  font-weight: 600;
}

.kills-field input,
.kills-rate output {
  min-width: 0;
  width: 100%;
  text-align: center;
  font-variant-numeric: tabular-nums;
}

.kills-time input {
  appearance: textfield;
}

.kills-time input::-webkit-inner-spin-button {
  appearance: none;
}

.kills-rate output {
  display: grid;
  align-items: center;
  min-height: 44px;
  padding: 6px 4px;
  overflow-wrap: anywhere;
  border: 1px solid var(--eht-border);
  border-radius: 7px;
  background: var(--eht-surface-3);
  color: var(--eht-ink-muted);
  font-size: 1rem;
  font-weight: 700;
}

.kills-rate .has-rate {
  background: var(--eht-emerald-soft);
  color: var(--eht-emerald-ink);
}

.kills-management {
  margin: 16px 0 24px;
}

.kills-actions .kills-clear:not(:disabled) {
  color: var(--eht-crimson);
  background: var(--eht-crimson-soft);
}

.kills-management button:disabled {
  opacity: 0.6;
}

.kills-guide {
  margin-top: 0;
}

.kills-reset-dialog {
  max-width: min(30rem, calc(100% - 24px));
  padding: 20px;
  border: 1px solid var(--eht-border-strong);
  border-radius: 12px;
  background: var(--eht-surface);
  color: var(--eht-ink);
  box-shadow: var(--eht-shadow);
}

.kills-reset-dialog::backdrop {
  background: rgb(0 0 0 / 68%);
}

.kills-reset-dialog h2 {
  margin-top: 0;
}

@media (max-width: 600px) {
  .kills-record-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
