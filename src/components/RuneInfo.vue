<template>
  <div class="rune-container">
    <h1>Đá Bổ Trợ &amp; Tầng Rơi</h1>
    <div class="rune-floor-finder">
      <label class="rune-finder-label" for="rune-floor-input">Tầng hiện tại</label>
      <input id="rune-floor-input" type="number" min="1" max="300" v-model.number="currentFloor" placeholder="VD: 235" />
      <div class="rune-floor-result" role="status">
        <template v-if="currentFloorStages">
          <div v-for="s in currentFloorStages" :key="s.name" class="rune-floor-result-item">
            <span>{{ s.name }}</span>
            <strong class="floor-chip" :class="{ empty: s.isEmpty }" :style="s.style">{{ s.text }}</strong>
          </div>
        </template>
        <p v-else class="rune-floor-empty">Nhập số tầng từ 1 đến 300 để tô sáng cấp Cổ Ngữ rơi tại tầng đó.</p>
      </div>
    </div>

    <h2>Bảng Tầng Rơi Cổ Ngữ (Rune)</h2>
    <p class="rune-note">Mỗi ô tương ứng với một khoảng tầng. Màu càng đậm thể hiện bậc Cổ Ngữ càng cao.</p>
    <p id="rune-floor-scroll-hint" class="matrix-hint rune-floor-hint">Vuốt ngang hoặc dùng phím mũi tên để xem thêm các tầng.</p>

    <div v-for="block in [0, 1, 2]" :key="block" class="rune-block">
      <h3 :id="'rune-floor-range-' + block">Tầng {{ block * 100 + 1 }} ~ {{ block * 100 + 100 }}</h3>
      <div class="matrix-region" tabindex="0" role="region" :aria-labelledby="'rune-floor-range-' + block" aria-describedby="rune-floor-scroll-hint">
        <table class="rune-matrix">
          <thead>
            <tr>
              <th scope="col" class="rune-row-label">Loại Cổ Ngữ</th>
              <th v-for="h in blockHeaders(block)" :key="h.from" scope="col">{{ h.from }}<br />~{{ h.to }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in runeRows" :key="row.name">
              <th scope="row" class="rune-row-label">{{ row.name }}</th>
              <td
                v-for="cell in blockCells(row, block)"
                :key="cell.from"
                :colspan="cell.span"
                :class="{ 'rune-empty': cell.stage === null, 'rune-active': isActiveCell(cell) }"
                :style="cell.stage === null ? null : bandStyle(row, cell.stage)"
              >
                <span class="rune-band-label">{{ cell.stage === null ? 'Chưa rơi' : 'Bậc ' + cell.stage }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <h2 id="rune-option-title">Chỉ Số Tối Đa Của Cổ Ngữ Thuộc Tính (Stat Rune)</h2>
    <p class="rune-note">Giá trị hiển thị là <b>mức tối đa</b> theo từng bậc. Các dòng trong cùng một nhóm dùng chung khung số.</p>
    <p id="rune-option-scroll-hint" class="matrix-hint rune-option-hint">Vuốt ngang hoặc dùng phím mũi tên để xem thêm các bậc.</p>
    <div class="matrix-region" tabindex="0" role="region" aria-labelledby="rune-option-title" aria-describedby="rune-option-scroll-hint">
      <table class="rune-option-table">
        <thead>
          <tr>
            <th scope="col" class="rune-row-label">Nhóm \ Bậc</th>
            <th v-for="n in 15" :key="n" scope="col">{{ n }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="g in runeOptionGroups" :key="g.label">
            <th scope="row" class="rune-row-label">Nhóm {{ g.label }}</th>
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

    <h2>Danh Sách Cổ Ngữ Kỹ Năng (Skill Rune)</h2>
    <table class="rune-skill-table">
      <tbody>
        <tr v-for="t in skillRuneList" :key="t.tier">
          <th scope="row">{{ t.tier }}<br />({{ t.runes.length }} loại)</th>
          <td>{{ t.runes.join(', ') }}</td>
        </tr>
      </tbody>
    </table>

    <div class="guide-box">
      <h2>Lưu Ý Nhanh</h2>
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
import '../styles/referenceTables.css';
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
      const lightness = 86 - ratio * 28;
      return {
        backgroundColor: `hsl(${row.hue}, 62%, ${lightness}%)`,
        color: '#0b0e12',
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
  container-type: inline-size;
}

.rune-container h2 {
  font-size: 19px;
  text-align: left;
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
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr));
  margin-top: 12px;
  gap: 6px 20px;
}

.rune-floor-result-item {
  display: flex;
  align-items: center;
  gap: 8px;
  justify-content: space-between;
  font-size: 14px;
}

.floor-chip {
  min-width: 58px;
  padding: 3px 8px;
  border-radius: 5px;
  font-size: 13px;
  text-align: center;
  white-space: nowrap;
}

.floor-chip.empty {
  background: var(--eht-surface-3);
  color: var(--eht-ink-muted);
}

.rune-floor-empty {
  grid-column: 1 / -1;
  margin: 0;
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

.rune-block h3 {
  font-size: 16px;
  text-align: left;
  margin-bottom: 6px;
  color: var(--eht-gold-ink);
}

.rune-matrix,
.rune-option-table,
.rune-skill-table {
  table-layout: auto;
  width: 100%;
  font-size: 13px;
  border-collapse: collapse;
}

.rune-matrix,
.rune-option-table {
  width: max-content;
  min-width: 100%;
  white-space: nowrap;
  border-collapse: separate;
  border-spacing: 0;
}

.rune-matrix {
  --rune-label-width: 10rem;
  table-layout: fixed;
  width: 100%;
  min-width: calc(var(--rune-label-width) + 30rem);
}

.rune-matrix .rune-row-label {
  width: var(--rune-label-width);
  white-space: normal;
}

.rune-option-table {
  min-width: max(100%, 34rem);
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

.rune-matrix :is(th, td),
.rune-option-table :is(th, td) {
  border-width: 0 1px 1px 0;
}

.rune-matrix thead th,
.rune-option-table thead th {
  border-top-width: 1px;
  font-weight: 600;
  line-height: 1.3;
  background: var(--eht-surface-2);
  color: var(--eht-gold-ink);
}

.rune-matrix td,
.rune-option-table td {
  font-weight: 700;
}

.rune-matrix td {
  padding-inline: 4px;
  white-space: normal;
}

.rune-matrix .rune-row-label,
.rune-option-table .rune-row-label {
  inset-inline-start: 0;
  position: sticky;
  z-index: 1;
  border-inline-start-width: 1px;
  background: var(--eht-surface-2);
  color: var(--eht-ink);
  font-weight: 700;
  text-align: left;
  border-inline-end-color: var(--eht-border-strong);
}

@container (max-width: 640px) {
  .rune-matrix {
    --rune-label-width: 6rem;
  }

  .rune-matrix td[colspan]:not([colspan="1"]) {
    text-align: left;
  }

  .rune-matrix td[colspan]:not([colspan="1"]) .rune-band-label {
    display: inline-block;
    position: sticky;
    inset-inline-start: calc(var(--rune-label-width) + 4px);
  }
}

@container (width < 36rem) {
  .rune-floor-hint {
    display: block;
  }
}

@container (width < 34rem) {
  .rune-option-hint {
    display: block;
  }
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

.guide-box h2 {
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
