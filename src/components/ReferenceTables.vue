<template>
  <section class="reference-info">
    <h1>{{ kind === 'tempering' ? '35 Dòng Tôi Luyện Lửa Địa Ngục' : '33 Tính Cách Thợ Săn' }}</h1>
    <label class="reference-filter">
      {{ kind === 'tempering' ? 'Tìm dòng tôi luyện' : 'Tìm tính cách' }}
      <input v-model="query" type="search" placeholder="Nhập tên hoặc hiệu ứng" />
    </label>
    <template v-if="kind === 'tempering'">
      <p>Trang bị cấp SSS và L (Tối Thượng) có xác suất xuất hiện từng dòng giống nhau. Khoảng số là giá trị N(%) trong mô tả dòng.</p>
      <div class="reference-scroll">
        <table class="stacked-reference tempering-table" role="table" aria-label="Bảng dòng tôi luyện">
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">Tên dòng chỉ số</th>
              <th scope="col" role="columnheader">Cộng dồn</th>
              <th scope="col" role="columnheader">Xác suất rơi</th>
              <th scope="col" role="columnheader">Bậc SSS (%)</th>
              <th scope="col" role="columnheader">Bậc L (%)</th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            <tr v-for="o in matchingRows" :key="o.name" role="row">
              <th scope="row" role="rowheader">{{ o.name }}</th>
              <td role="cell"><span class="stacked-label" aria-hidden="true">Cộng dồn</span>{{ o.stack ? 'Có thể' : 'Không' }}</td>
              <td role="cell"><span class="stacked-label" aria-hidden="true">Xác suất rơi</span>{{ o.chance.toFixed(2) }}%</td>
              <td role="cell"><span class="stacked-label" aria-hidden="true">Bậc SSS (%)</span>{{ o.sss }}</td>
              <td role="cell"><span class="stacked-label" aria-hidden="true">Bậc L (%)</span>{{ o.legendary }}</td>
            </tr>
            <tr v-if="!matchingRows.length" role="row">
              <td class="stacked-full" role="cell" colspan="5">Không tìm thấy dòng tôi luyện phù hợp.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>Các dòng đặc hiệu của trang bị Unique không xuất hiện khi Tôi Luyện. Dữ liệu theo thông báo v1.381.</p>
      <a href="https://cafe.naver.com/evilhuntertycoon/51803" target="_blank" rel="noopener noreferrer">
        Nguồn gốc: Thông báo chính thức v1.381
      </a>
    </template>
    <template v-else>
      <div class="personality-legend" role="group" aria-label="Chú thích nhóm tính cách">
        <span v-for="(label, category) in personalityCategories" :key="category" :class="['legend-pill', 'personality-' + category]">
          {{ label }}
        </span>
      </div>
      <div class="reference-scroll">
        <table class="stacked-reference personality-table" role="table" aria-label="Bảng tính cách">
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">Tính cách</th>
              <th scope="col" role="columnheader">Phân loại</th>
              <th scope="col" role="columnheader">Hiệu ứng</th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            <tr v-for="p in matchingRows" :key="p.name" role="row">
              <th scope="row" role="rowheader">{{ p.name }}</th>
              <td role="cell"><span :class="'personality-' + p.category">{{ personalityCategories[p.category] }}</span></td>
              <td class="personality-effect" role="cell">{{ p.effect }}</td>
            </tr>
            <tr v-if="!matchingRows.length" role="row">
              <td class="stacked-full" role="cell" colspan="3">Không tìm thấy tính cách phù hợp.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <a href="https://cafe.naver.com/evilhuntertycoon/16163" target="_blank" rel="noopener noreferrer">
        Nguồn tham khảo: Tổng hợp tính cách Thợ Săn (Harimeong)
      </a>
    </template>
  </section>
</template>

<script>
import '../styles/referenceTables.css';
import { temperingOptions, personalities, personalityCategories } from '../data/referenceData';
import { searchText } from '../utils/searchText';

export default {
  name: 'ReferenceTables',
  props: {
    kind: { type: String, required: true },
  },
  data: () => ({ query: '', personalityCategories }),
  computed: {
    matchingRows() {
      const term = searchText(this.query.trim());
      const rows = this.kind === 'tempering' ? temperingOptions : personalities;
      return rows.filter(row => searchText([row.name, row.effect].join(' ')).includes(term));
    },
  },
};
</script>

<style scoped>
.reference-filter {
  display: grid;
  gap: 5px;
  width: min(100%, 22rem);
  font-weight: 600;
}

.reference-filter input[type="search"] {
  min-width: 0;
  min-height: 44px;
  font-size: 16px;
}

.reference-info {
  text-align: left;
}

.reference-info p {
  line-height: 1.6;
  color: var(--eht-ink-muted);
}

.reference-scroll {
  margin: 16px 0;
}

table {
  table-layout: auto;
  width: 100%;
  text-align: left;
  border-collapse: collapse;
  font-size: 14px;
}

thead th {
  background: var(--eht-surface-2);
  color: var(--eht-gold-ink);
}

tbody th {
  font-weight: 700;
}

.tempering-table td:not(.stacked-full) {
  font-variant-numeric: tabular-nums;
}

@media (min-width: 701px) {
  th,
  td {
    padding: 11px 12px;
    border: 1px solid var(--eht-border);
  }

  .tempering-table th:not(:first-child),
  .tempering-table td:not(.stacked-full) {
    text-align: right;
    white-space: nowrap;
  }

  .personality-table th:nth-child(2) {
    width: 18%;
  }
}

@media (max-width: 700px) {
  .personality-table {
    --stacked-columns: minmax(0, 1fr) fit-content(45%);
  }

  .personality-table tbody th {
    grid-column: auto;
  }

  .personality-table .personality-effect {
    grid-column: 1 / -1;
  }
}

a {
  color: var(--eht-gold-ink);
}

.personality-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  font-weight: 600;
  margin: 12px 0;
}

.legend-pill {
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--eht-surface-2);
  border: 1px solid var(--eht-border);
  font-size: 13px;
}

.personality-combat {
  color: var(--eht-emerald-ink);
  font-weight: 600;
}

.personality-utility {
  color: var(--eht-gold-ink);
  font-weight: 600;
}

.personality-negative {
  color: var(--eht-crimson);
  font-weight: 600;
}

.personality-neutral {
  color: var(--eht-ink-muted);
}
</style>
