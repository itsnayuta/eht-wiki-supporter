<template>
  <div class="rune-container">
    <h1>Đá Bổ Trợ &amp; Tầng Rơi</h1>
    <div class="rune-floor-finder">
      <label class="rune-finder-label" for="rune-floor-input">Tầng hiện tại</label>
      <input id="rune-floor-input" type="number" min="1" max="300" v-model.number="currentFloor" placeholder="VD: 235" />
      <div class="rune-floor-result" v-if="currentFloorStages" role="status">
        <span v-for="s in currentFloorStages" :key="s.name" class="floor-chip" :class="{ empty: s.isEmpty }" :style="s.style">
          {{ s.name }} · {{ s.text }}
        </span>
      </div>
      <div class="rune-floor-result rune-floor-empty" v-else>
        Nhập số tầng từ 1 đến 300 để tô sáng cấp Cổ Ngữ rơi tại tầng đó.
      </div>
    </div>

    <h3>Bảng Tầng Rơi Cổ Ngữ (Rune)</h3>
    <p class="rune-note">Mỗi ô tương ứng với một khoảng tầng. Màu càng đậm thể hiện bậc Cổ Ngữ càng cao.</p>

    <div v-for="block in [0, 1, 2]" :key="block" class="rune-block">
      <h4>Tầng {{ block * 100 + 1 }} ~ {{ block * 100 + 100 }}</h4>
      <div class="rune-scroll">
        <table class="rune-matrix">
          <thead>
            <tr>
              <th class="rune-row-label">Loại Cổ Ngữ</th>
              <th v-for="h in blockHeaders(block)" :key="h.from">{{ h.from }}<br />~{{ h.to }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in runeRows" :key="row.name">
              <th class="rune-row-label">{{ row.name }}</th>
              <td
                v-for="cell in blockCells(row, block)"
                :key="cell.from"
                :colspan="cell.span"
                :class="{ 'rune-empty': cell.stage === null, 'rune-active': isActiveCell(cell) }"
                :style="cell.stage === null ? null : bandStyle(row, cell.stage)"
              >
                {{ cell.stage === null ? 'Chưa rơi' : 'Bậc ' + cell.stage }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <h3>Chỉ Số Tối Đa Của Cổ Ngữ Thuộc Tính (Stat Rune)</h3>
    <p class="rune-note">Giá trị hiển thị là <b>mức tối đa</b> theo từng bậc. Các dòng trong cùng một nhóm dùng chung khung số.</p>
    <div class="rune-scroll">
      <table class="rune-option-table">
        <thead>
          <tr>
            <th class="rune-row-label">Nhóm \ Bậc</th>
            <th v-for="n in 15" :key="n">{{ n }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="g in runeOptionGroups" :key="g.label">
            <th class="rune-row-label">Nhóm {{ g.label }}</th>
            <td v-for="(v, i) in g.values" :key="i">{{ v }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <div class="rune-group-list">
      <div v-for="g in runeOptionGroups" :key="g.label" class="rune-group-item">
        <div class="rune-group-head">
          <span class="rune-group-badge">{{ g.label }}</span>{{ g.title }} ({{ g.options.length }} dòng)
        </div>
        <div class="rune-group-options">{{ g.options.join(', ') }}</div>
      </div>
    </div>

    <h3>Danh Sách Cổ Ngữ Kỹ Năng (Skill Rune)</h3>
    <table class="rune-skill-table">
      <tbody>
        <tr v-for="t in skillRuneList" :key="t.tier">
          <th>{{ t.tier }}<br />({{ t.runes.length }} loại)</th>
          <td>{{ t.runes.join(', ') }}</td>
        </tr>
      </tbody>
    </table>

    <div class="guide-box">
      <h3>Lưu Ý Nhanh</h3>
      <ol class="rune-guide">
        <li>Mọi Cổ Ngữ đều chỉ rơi tại <b>Sân Trước Lâu Đài Ma Vương (Dark Castle Front Yard)</b>. Tầng càng cao thì bậc Cổ Ngữ rơi càng lớn.</li>
        <li>Các Cổ Ngữ Kỹ Năng cùng bậc chuyển chức đều có ngưỡng tầng rơi giống nhau.</li>
        <li>Cổ Ngữ Thuộc Tính từ tầng 1~100 cứ mỗi 10 tầng tăng 1 bậc (đạt Bậc 10 ở tầng 91~100), giữ Bậc 10 suốt tầng 101~200, và từ tầng 201 trở đi mỗi 20 tầng tăng 1 bậc tới Bậc 15.</li>
        <li>Riêng Cổ Ngữ Kỹ Năng Bậc 3 duy trì Bậc 3 thêm ở tầng 201~210 trước khi tăng mỗi 20 tầng.</li>
        <li>Dữ liệu Bậc 11~15 chưa công bố mức tối thiểu nên bảng chỉ ghi giá trị tối đa.</li>
        <li>Nhóm A từ bậc 1~10 tăng +1 mỗi 2 bậc, nhưng từ bậc 11 trở lên sẽ tăng +1 ở mỗi bậc.</li>
      </ol>
    </div>
  </div>
</template>

<script>
import { runeRows, runeOptionGroups, skillRuneList } from '../data/runeData';

export default {
  name: 'RuneInfo',
  data() {
    return {
      currentFloor: null,
      runeRows,
      runeOptionGroups,
      skillRuneList,
    };
  },
  computed: {
    currentFloorStages() {
      const floor = Number(this.currentFloor);
      if (!floor || floor < 1 || floor > 300) return null;
      const columnStart = Math.floor((floor - 1) / 10) * 10 + 1;
      return this.runeRows.map(row => {
        const stage = this.stageAtColumn(row, columnStart);
        return {
          name: row.name,
          isEmpty: stage === null,
          text: stage === null ? 'Chưa rơi' : 'Bậc ' + stage,
          style: stage === null ? {} : this.bandStyle(row, stage),
        };
      });
    },
  },
  methods: {
    blockHeaders(block) {
      return Array.from({ length: 10 }, (_, i) => {
        const from = block * 100 + i * 10 + 1;
        return { from, to: from + 9 };
      });
    },
    stageAtColumn(row, columnStart) {
      const band = row.bands.find(b => columnStart >= b.from && columnStart + 9 <= b.to);
      return band ? band.stage : null;
    },
    blockCells(row, block) {
      const cells = [];
      for (let i = 0; i < 10; i++) {
        const from = block * 100 + i * 10 + 1;
        const stage = this.stageAtColumn(row, from);
        const last = cells[cells.length - 1];
        if (last && last.stage === stage) {
          last.span += 1;
        } else {
          cells.push({ stage, span: 1, from });
        }
      }
      return cells;
    },
    bandStyle(row, stage) {
      const ratio = row.maxStage > 1 ? (stage - 1) / (row.maxStage - 1) : 0;
      const lightness = 86 - ratio * 34;
      return {
        backgroundColor: `hsl(${row.hue}, 62%, ${lightness}%)`,
        color: lightness < 66 ? '#ffffff' : '#1b222c',
      };
    },
    isActiveCell(cell) {
      const floor = Number(this.currentFloor);
      if (!floor) return false;
      return floor >= cell.from && floor <= cell.from + cell.span * 10 - 1;
    },
  },
};
</script>

<style scoped>
.rune-container {
  margin-top: 8px;
}

.rune-floor-finder {
  padding: 16px;
  border: 1px solid var(--eht-border-strong);
  border-radius: 10px;
  background-color: var(--eht-surface-2);
}

.rune-finder-label {
  font-weight: 700;
  font-size: 16px;
  margin-right: 10px;
  color: var(--eht-gold);
}

.rune-floor-finder input[type="number"] {
  width: 110px;
  min-height: 44px;
  padding: 6px 10px;
  border: 1px solid var(--eht-border-strong);
  border-radius: 6px;
  font-size: 16px;
  background: var(--eht-input-bg);
  color: var(--eht-ink);
  box-sizing: border-box;
}

.rune-floor-result {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
}

.rune-floor-result .floor-chip {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid rgba(0, 0, 0, 0.18);
  font-size: 13px;
  font-weight: 700;
}

.rune-floor-result .floor-chip.empty {
  background: var(--eht-surface-3);
  color: var(--eht-ink-muted);
  border-color: var(--eht-border);
}

.rune-floor-empty {
  color: var(--eht-ink-muted);
  font-size: 13px;
}

.rune-note {
  font-size: 13px;
  color: var(--eht-ink-muted);
  margin: 0 0 10px;
  text-align: left;
}

.rune-block {
  margin-bottom: 20px;
}

.rune-block h4 {
  text-align: left;
  margin-bottom: 6px;
  color: var(--eht-gold);
}

.rune-scroll {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.rune-matrix,
.rune-option-table,
.rune-skill-table {
  table-layout: auto;
  width: 100%;
  font-size: 12px;
  border-collapse: collapse;
}

.rune-matrix,
.rune-option-table {
  width: max-content;
  min-width: 100%;
  white-space: nowrap;
}

.rune-matrix th,
.rune-matrix td,
.rune-option-table th,
.rune-option-table td,
.rune-skill-table th,
.rune-skill-table td {
  padding: 7px 6px;
  border: 1px solid var(--eht-border);
}

.rune-matrix thead th,
.rune-option-table thead th {
  font-weight: 600;
  line-height: 1.3;
  background: var(--eht-surface-2);
  color: var(--eht-gold);
}

.rune-matrix td,
.rune-option-table td {
  font-weight: 700;
}

.rune-row-label {
  position: sticky;
  left: 0;
  z-index: 1;
  background: var(--eht-surface-2);
  color: var(--eht-ink);
  font-weight: 700;
  text-align: left;
  box-shadow: 1px 0 0 var(--eht-border-strong);
}

.rune-matrix td.rune-empty {
  background-color: var(--eht-surface-3);
  color: var(--eht-ink-muted);
  font-weight: 400;
}

.rune-matrix td.rune-active {
  outline: 3px solid var(--eht-crimson);
  outline-offset: -3px;
}

.rune-group-list {
  margin: 14px 0 24px;
  text-align: left;
}

.rune-group-item {
  padding: 10px 0;
  border-bottom: 1px solid var(--eht-border);
}

.rune-group-head {
  font-weight: 700;
  font-size: 14px;
}

.rune-group-badge {
  display: inline-block;
  width: 22px;
  height: 22px;
  line-height: 22px;
  margin-right: 8px;
  border-radius: 50%;
  background-color: var(--eht-gold);
  color: #18140d;
  text-align: center;
  font-size: 12px;
  font-weight: 700;
}

.rune-group-options {
  font-size: 13px;
  color: var(--eht-ink-muted);
  margin-top: 4px;
  padding-left: 30px;
}

.rune-skill-table th {
  width: 110px;
  font-size: 13px;
  background: var(--eht-surface-2);
  color: var(--eht-gold);
}

.rune-skill-table td {
  text-align: left;
  font-size: 13px;
  line-height: 1.6;
}

.guide-box {
  margin-top: 20px;
  padding: 16px 20px;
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
