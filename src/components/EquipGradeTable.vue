<template>
  <div class="equip-grade-container">
    <h1>Bảng Phân Cấp Chỉ Số Trang Bị</h1>
    <div class="equip-grade-tabs" role="group" aria-label="Bậc trang bị">
      <button
        v-for="g in equipGrades"
        :key="g.id"
        type="button"
        :aria-pressed="equipGradeTier === g.id"
        @click="equipGradeTier = g.id"
      >
        {{ g.id }}
      </button>
    </div>

    <h2>{{ currentEquipGrade.label }}</h2>
    <p id="equip-grade-scroll-hint" class="matrix-hint">Vuốt ngang hoặc dùng phím mũi tên để xem thêm các bậc.</p>

    <div
      v-for="group in gradeGroups"
      :key="group.key"
      class="matrix-region"
      tabindex="0"
      role="region"
      :aria-label="group.label"
      aria-describedby="equip-grade-scroll-hint"
    >
      <table class="equip-grade-table">
        <thead>
          <tr>
            <th class="equip-opt-head" :class="{ weapon: group.key === 'weapon' }" scope="col">{{ group.label }}</th>
            <th v-for="h in equipTierHeaders" :key="h" :style="headStyle(h)" scope="col">{{ h }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in currentEquipGrade[group.key]" :key="row.opts">
            <th class="equip-opt" scope="row">{{ row.opts }}</th>
            <td v-for="(val, j) in row.v" :key="j" class="grade-val" :style="cellVars(j)">{{ val }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="guide-box">
      <h3>Lưu Ý Nhanh</h3>
      <ol class="rune-guide">
        <li>Các con số là <b>giá trị tối đa</b> có thể xuất hiện ở mỗi bậc phẩm chất (từ MAX đến C).</li>
        <li>Những dòng chỉ số được gộp chung trên một hàng có cùng khung giá trị ở từng bậc.</li>
      </ol>
    </div>
  </div>
</template>

<script>
import '../styles/referenceTables.css';
import { equipGrades, equipTierHeaders, equipGradeColors } from '../data/equipGradeData';

const gradeGroups = [
  { key: 'common', label: 'Dòng Chung Trang Bị' },
  { key: 'weapon', label: 'Dòng Riêng Vũ Khí' },
];

export default {
  name: 'EquipGradeTable',
  data() {
    return {
      equipGrades,
      equipTierHeaders,
      gradeGroups,
      equipGradeTier: 'Khởi Thủy',
    };
  },
  computed: {
    currentEquipGrade() {
      return equipGrades.find(g => g.id === this.equipGradeTier) || equipGrades[0];
    },
  },
  methods: {
    headStyle(h) {
      const c = equipGradeColors[h];
      return c ? { backgroundColor: c.head, color: h === 'MAX' || h === 'S' ? '#101419' : '#ffffff' } : {};
    },
    cellVars(j) {
      const c = equipGradeColors[equipTierHeaders[j]];
      return c ? { '--grade-bg-dark': c.cell, '--grade-bg-light': c.lightCell } : {};
    },
  },
};
</script>

<style scoped>
.equip-grade-container {
  margin-top: 8px;
  container-type: inline-size;
}

.equip-grade-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 14px;
  flex-wrap: wrap;
}

.equip-grade-tabs button {
  flex: 1 1 30%;
  max-width: 170px;
  min-height: 44px;
  padding-inline: 8px;
  font-size: 14px;
  font-weight: 700;
  border-radius: 8px;
  border: 1px solid var(--eht-border-strong);
  background: var(--eht-surface-2);
  color: var(--eht-ink);
  cursor: pointer;
}

.equip-grade-tabs button[aria-pressed="true"] {
  background: var(--eht-gold-soft);
  border-color: var(--eht-gold);
  color: var(--eht-gold-ink);
}

.matrix-region {
  margin-bottom: 16px;
}

.equip-grade-table {
  table-layout: fixed;
  width: 100%;
  font-size: 14px;
  border-collapse: separate;
  border-spacing: 0;
  font-variant-numeric: tabular-nums;
}

.equip-grade-table th,
.equip-grade-table td {
  padding: 9px 10px;
  border: 0 solid var(--eht-border);
  border-width: 0 1px 1px 0;
}

.equip-grade-table thead th {
  border-top-width: 1px;
}

.equip-grade-table th:first-child {
  position: sticky;
  inset-inline-start: 0;
  z-index: 1;
  border-inline-start-width: 1px;
  border-inline-end-color: var(--eht-border-strong);
  text-align: left;
}

.equip-grade-table .equip-opt-head {
  width: 44%;
  background: var(--eht-surface-2);
  color: var(--eht-gold-ink);
}

.equip-grade-table .equip-opt-head.weapon {
  background: var(--eht-surface-3);
}

.equip-grade-table .equip-opt {
  font-weight: 600;
  background: var(--eht-surface);
}

@container (max-width: 500px) {
  .equip-grade-table {
    min-width: 352px;
    font-size: 13px;
    line-height: 1.45;
  }

  .equip-grade-table th,
  .equip-grade-table td {
    padding: 8px 6px;
  }

  .equip-grade-table .equip-opt-head {
    width: 8.5rem;
  }

  .equip-grade-table thead th:nth-child(2) {
    width: 3rem;
  }
}

@container (max-width: 351px) {
  .matrix-hint {
    display: block;
  }
}

.grade-val {
  background-color: var(--grade-bg-dark);
  color: #f3f6fa;
  font-weight: 700;
  text-align: center;
}

html[data-theme="light"] .grade-val {
  background-color: var(--grade-bg-light);
  color: #1e242b;
}

.guide-box {
  margin-top: 16px;
  padding: 14px 18px;
  border-radius: 10px;
  background: var(--eht-surface-2);
  border: 1px solid var(--eht-border);
  text-align: left;
}

.guide-box h3 {
  margin-top: 0;
  text-align: left;
}

.rune-guide {
  margin: 0;
  padding-left: 20px;
}

.rune-guide li {
  margin-bottom: 5px;
}
</style>
