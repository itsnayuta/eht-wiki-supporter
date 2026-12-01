<template>
  <section class="reference-info">
    <template v-if="kind === 'tempering'">
      <h3>35 Dòng Tôi Luyện Lửa Địa Ngục (Hellfire Tempering)</h3>
      <p>Trang bị cấp SSS và L (Tối Thượng) có xác suất xuất hiện từng dòng giống nhau. Khoảng số là giá trị N(%) trong mô tả dòng.</p>
      <div class="reference-scroll">
        <table>
          <thead>
            <tr>
              <th>Tên dòng chỉ số</th>
              <th>Cộng dồn</th>
              <th>Xác suất rơi</th>
              <th>Bậc SSS (%)</th>
              <th>Bậc L (%)</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="o in temperingOptions" :key="o.name">
              <td>{{ o.name }}</td>
              <td>{{ o.stack ? 'Có thể' : 'Không' }}</td>
              <td>{{ o.chance.toFixed(2) }}%</td>
              <td>{{ o.sss }}</td>
              <td>{{ o.legendary }}</td>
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
      <h3>33 Tính Cách Thợ Săn (Personalities)</h3>
      <div class="personality-legend" aria-label="Chú thích nhóm tính cách">
        <span v-for="(label, category) in personalityCategories" :key="category" :class="['legend-pill', 'personality-' + category]">
          {{ label }}
        </span>
      </div>
      <div class="reference-scroll">
        <table>
          <thead>
            <tr>
              <th>STT</th>
              <th>Tính cách</th>
              <th>Hiệu ứng</th>
              <th>Phân loại</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(p, i) in personalities" :key="p.name">
              <td>{{ i + 1 }}</td>
              <td :class="'personality-' + p.category">{{ p.name }}</td>
              <td :class="'personality-' + p.category">{{ p.effect }}</td>
              <td :class="'personality-' + p.category">{{ personalityCategories[p.category] }}</td>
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
import { temperingOptions, personalities, personalityCategories } from '../data/referenceData';

export default {
  name: 'ReferenceTables',
  props: {
    kind: { type: String, required: true },
  },
  data: () => ({ temperingOptions, personalities, personalityCategories }),
};
</script>

<style scoped>
.reference-info {
  max-width: 1100px;
  margin: 8px auto;
  padding: 0 8px;
  text-align: left;
}

.reference-info p {
  line-height: 1.6;
  color: var(--eht-ink-muted);
}

.reference-scroll {
  overflow-x: auto;
  margin: 16px 0;
}

table {
  width: 100%;
  min-width: 560px;
  table-layout: auto;
  text-align: left;
  border-collapse: collapse;
  font-size: 14px;
}

th,
td {
  padding: 11px 12px;
  border: 1px solid var(--eht-border);
}

th {
  background: var(--eht-surface-2);
  color: var(--eht-gold);
  white-space: nowrap;
}

tbody tr:nth-child(even) {
  background: var(--eht-surface-2);
}

td:not(:first-child) {
  min-width: 65px;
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
  color: var(--eht-danger-ink);
  font-weight: 600;
}

.personality-neutral {
  color: var(--eht-ink-muted);
}
</style>
