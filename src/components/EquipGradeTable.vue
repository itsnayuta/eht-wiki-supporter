<template>
  <div class="equip-grade-container">
    <h1>Bảng Phân Cấp Chỉ Số Trang Bị</h1>
    <div class="equip-grade-tabs" role="tablist" aria-label="Bậc trang bị">
      <button
        v-for="g in equipGrades"
        :key="g.id"
        role="tab"
        :aria-selected="equipGradeTier === g.id"
        :class="{ active: equipGradeTier === g.id }"
        @click="equipGradeTier = g.id"
      >
        {{ g.id }}
      </button>
    </div>

    <h2>{{ currentEquipGrade.label }}</h2>

    <div class="rune-scroll">
      <table class="equip-grade-table">
        <thead>
          <tr>
            <th class="equip-opt-head">Dòng Chung Trang Bị</th>
            <th v-for="h in equipTierHeaders" :key="h" :style="headStyle(h)">{{ h }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, i) in currentEquipGrade.common" :key="i">
            <td class="equip-opt">{{ row.opts }}</td>
            <td v-for="(val, j) in row.v" :key="j" class="grade-val" :style="cellVars(j)">{{ val }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="rune-scroll">
      <table class="equip-grade-table">
        <thead>
          <tr>
            <th class="equip-opt-head weapon">Dòng Riêng Vũ Khí</th>
            <th v-for="h in equipTierHeaders" :key="h" :style="headStyle(h)">{{ h }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, i) in currentEquipGrade.weapon" :key="i">
            <td class="equip-opt">{{ row.opts }}</td>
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
import { equipGrades, equipTierHeaders, equipGradeColors } from '../data/equipGradeData';

export default {
  name: 'EquipGradeTable',
  data() {
    return {
      equipGrades,
      equipTierHeaders,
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
      return c ? { backgroundColor: c.head, color: '#ffffff' } : {};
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
}

.equip-grade-tabs {
  display: flex;
  gap: 8px;
  justify-content: center;
  margin-bottom: 14px;
  flex-wrap: wrap;
}

.equip-grade-tabs button {
  flex: 1 1 30%;
  max-width: 170px;
  min-height: 44px;
  font-size: 14px;
  font-weight: 700;
  border-radius: 8px;
  border: 1px solid var(--eht-border-strong);
  background: var(--eht-surface-2);
  color: var(--eht-ink);
  cursor: pointer;
}

.equip-grade-tabs button.active {
  background: var(--eht-gold);
  border-color: var(--eht-gold);
  color: #18140d;
}

.rune-scroll {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.equip-grade-table {
  table-layout: auto;
  width: 100%;
  font-size: 13px;
  margin-bottom: 16px;
}

.equip-grade-table th,
.equip-grade-table td {
  padding: 8px 10px;
  border: 1px solid var(--eht-border);
}

.equip-grade-table .equip-opt-head {
  background: var(--eht-surface-2);
  color: var(--eht-gold);
  text-align: left;
}

.equip-grade-table .equip-opt-head.weapon {
  background: var(--eht-surface-3);
}

.equip-grade-table .equip-opt {
  text-align: left;
  font-weight: 700;
  white-space: normal;
  min-width: 160px;
  background: var(--eht-surface);
}

.grade-val {
  background-color: var(--grade-bg-dark);
  color: #f3f6fa;
  font-weight: 700;
  text-align: center;
}

:global(html[data-theme="light"]) .grade-val {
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
