<template>
  <div class="kills-calculator-container">
    <h3>{{ t.kills.title }}</h3>
    <div class="table-scroll">
      <table>
        <thead>
          <tr>
            <th v-for="h in t.kills.headers" :key="h">{{ h }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(record, index) in killsRecords" :key="index">
            <td><input type="number" aria-label="Tháng" v-model.number="record.month" min="1" max="12" :placeholder="t.kills.placeholders.month" /></td>
            <td><input type="number" aria-label="Ngày" v-model.number="record.day" min="1" max="31" :placeholder="t.kills.placeholders.day" /></td>
            <td><input type="number" aria-label="Giờ" v-model.number="record.hour" min="0" max="23" :placeholder="t.kills.placeholders.hour" /></td>
            <td><input type="number" aria-label="Phút" v-model.number="record.minute" min="0" max="59" :placeholder="t.kills.placeholders.minute" /></td>
            <td><input type="number" aria-label="Tổng số quái" v-model.number="record.kills" min="0" :placeholder="t.kills.placeholders.kills" /></td>
            <td><input type="text" aria-label="Kill mỗi giờ" :value="record.kph !== null ? record.kph : ''" readonly class="kpm-display-input" /></td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="kills-buttons">
      <button type="button" @click="fillCurrentTime">{{ t.kills.fillNow }}</button>
      <button type="button" @click="addKillsRecord">{{ t.kills.addRow }}</button>
      <button type="button" @click="resetKillsRecords">{{ t.kills.resetAll }}</button>
      <button type="button" @click="resetExcludingLastKillsRecord">{{ t.kills.resetKeepLast }}</button>
    </div>

    <ol class="kills-guide">
      <h3>{{ t.common.guideHeading }}</h3>
      <li>Nhập <strong>Tháng, Ngày, Giờ, Phút</strong> và <strong>Tổng số quái của Trưởng làng</strong> vào dòng đầu tiên.</li>
      <li>Nhấn <strong>Điền giờ hiện tại</strong> để tự điền mốc thời gian hiện tại vào dòng trống tiếp theo (hệ thống tự thêm dòng mới nếu bảng đã kín).</li>
      <li>Sau một khoảng thời gian farm, mở lại game và nhập mốc thời gian mới cùng tổng số quái ở dòng kế tiếp; hệ thống sẽ tính ra số <strong>Kill / Giờ</strong> dựa trên chênh lệch với dòng liền trước.</li>
      <li>Dùng nút <strong>Thêm dòng</strong> để ghi chép thêm nhiều mốc theo dõi.</li>
      <li>Nhấn <strong>Xóa toàn bộ bảng</strong> để đặt lại toàn bộ dữ liệu về 4 dòng trống ban đầu.</li>
      <li>Nhấn <strong>Giữ lại dòng cuối đầy đủ</strong> khi bảng quá dài để dời bản ghi hoàn chỉnh cuối cùng lên dòng đầu tiên và xóa phần còn lại.</li>
    </ol>
  </div>
</template>

<script>
import { VI_TEXT } from '../i18n/translations';
import {
  emptyKillRecord,
  createInitialKillRecords,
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
    };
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
    },
    fillCurrentTime() {
      let targetRecord = this.killsRecords.find(record =>
        [record.month, record.day, record.hour, record.minute].every(v => v === null || v === '')
      );
      if (!targetRecord) {
        this.addKillsRecord();
        targetRecord = this.killsRecords[this.killsRecords.length - 1];
      }
      const now = new Date();
      targetRecord.month = now.getMonth() + 1;
      targetRecord.day = now.getDate();
      targetRecord.hour = now.getHours();
      targetRecord.minute = now.getMinutes();
    },
    resetKillsRecords() {
      this.killsRecords = createInitialKillRecords();
    },
    resetExcludingLastKillsRecord() {
      if (this.killsRecords.length > 0) {
        const lastCandidate = this.killsRecords[this.killsRecords.length - 1];
        if (isCompleteKillRecord(lastCandidate)) {
          const lastRecord = { ...lastCandidate, kph: null };
          this.killsRecords = [lastRecord, emptyKillRecord(), emptyKillRecord(), emptyKillRecord()];
          return;
        }
      }
      this.resetKillsRecords();
    },
    saveKillsRecords() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.killsRecords));
      } catch {
        // Ignore storage errors
      }
    },
    loadKillsRecords() {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            this.killsRecords = parsed;
          }
        }
      } catch {
        this.killsRecords = createInitialKillRecords();
      }
      while (this.killsRecords.length < 4) {
        this.killsRecords.push(emptyKillRecord());
      }
      this.killsRecords = recalculateKPHs(this.killsRecords);
    },
  },
};
</script>

<style scoped>
.table-scroll {
  overflow-x: auto;
}

.kills-calculator-container table {
  min-width: 520px;
}

.kills-calculator-container table input {
  width: 100%;
  padding: 6px;
  box-sizing: border-box;
}

.kills-calculator-container table th,
.kills-calculator-container table td {
  padding: 6px;
}

.kills-buttons {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.kills-buttons button {
  flex: 1 1 160px;
}

.kills-calculator-container table input.kpm-display-input {
  background-color: var(--eht-emerald-soft);
  color: var(--eht-emerald-ink);
  border-color: rgba(34, 181, 120, 0.35);
  font-weight: 800;
}
</style>
